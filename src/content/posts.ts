import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { z } from "zod";

/**
 * Blog posts, read from `content/blog/*.md` at build time.
 *
 * Posts used to live as objects inside data.ts with their bodies in escaped
 * template literals, which meant only a developer could publish and a stray
 * backtick broke the build. One file per post means writing a post is writing
 * Markdown, and a bad post fails its own check instead of the whole site.
 *
 * Frontmatter is parsed here rather than with a library: the shape is small
 * and fixed, and the site already renders this Markdown dialect with its own
 * `Prose` component (see components/ui/prose.tsx).
 */

const DIR = path.join(process.cwd(), "content/blog");

export const postFrontmatter = z.object({
  title: z.string().min(1).max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lower-case words joined by hyphens"),
  category: z.string().min(1),
  tags: z.array(z.string()).default([]),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "publishedAt must be YYYY-MM-DD"),
  updatedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  cover: z.string().min(1),
  /**
   * What the cover image shows, for a screen reader. Optional only because the
   * older posts predate it and fall back to the alt text in data.ts's media
   * map. New posts set it: it keeps a post's words and its picture in one
   * file, so publishing one never means editing TypeScript.
   */
  coverAlt: z.string().min(1).max(200).optional(),
  /** `howto` adds HowTo schema on top of Article. */
  type: z.enum(["article", "howto"]).default("article"),
  excerpt: z.string().min(1).max(300),
  /**
   * Set once a human has checked every figure in the post against a source.
   * The content check refuses to publish unverified numbers (see
   * scripts/check-posts.mjs).
   */
  verified: z.boolean().default(false),
  /**
   * Three or four lines answering the post's question outright, shown in a box
   * above the article.
   *
   * This is the part an answer engine lifts. A model asked "what makes a
   * quick commerce listing sell" will quote a short, self-contained list long
   * before it paraphrases eight hundred words of prose, so the summary is
   * written to stand on its own away from the page.
   */
  takeaways: z.array(z.string()).default([]),
  /**
   * The follow-up questions a reader asks after the post answers the first
   * one, each written as `Question | Answer`.
   *
   * Rendered as an accordion and emitted as FAQPage structured data. This is
   * the shape an answer engine reads most readily: a question it was asked,
   * next to an answer short enough to quote whole.
   */
  faqs: z
    .array(z.string())
    .default([])
    .transform((entries) =>
      entries
        .map((entry) => {
          const at = entry.indexOf("|");
          if (at === -1) return { question: entry.trim(), answer: "" };
          return { question: entry.slice(0, at).trim(), answer: entry.slice(at + 1).trim() };
        })
        .filter((f) => f.question && f.answer),
    ),
  /**
   * What the post was written from, listed under it so a reader can check the
   * claims themselves. Each entry is `Title | https://url`, written as a block
   * list in the frontmatter.
   *
   * This matters more than it looks on an unattended blog: the writer cannot
   * mark its own figures as checked, so the sources are how a claim earns
   * trust. A post about platform mechanics with no sources is a post written
   * from memory.
   */
  sources: z
    .array(z.string())
    .default([])
    .transform((entries) =>
      entries
        .map((entry) => {
          const at = entry.indexOf("|");
          if (at === -1) return { title: entry.trim(), url: "" };
          return { title: entry.slice(0, at).trim(), url: entry.slice(at + 1).trim() };
        })
        .filter((s) => s.title && s.url),
    ),
});

export type PostFrontmatter = z.infer<typeof postFrontmatter>;
export type PostFile = PostFrontmatter & { content: string; file: string };

/** Scalar YAML: strings, quoted strings, booleans and `[a, b]` lists. */
function parseValue(raw: string): string | boolean | string[] {
  const value = raw.trim();
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => String(parseValue(part)));
  }
  if (value === "true") return true;
  if (value === "false") return false;
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    try {
      return JSON.parse(value.startsWith("'") ? `"${value.slice(1, -1)}"` : value) as string;
    } catch {
      return value.slice(1, -1);
    }
  }
  return value;
}

/** Splits a `---` fenced header from the body. */
export function parsePost(source: string, file: string): PostFile {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${file}: missing --- frontmatter block`);
  const [, header, body] = match;

  const fields: Record<string, unknown> = {};
  // A key with nothing after the colon opens a block list, which the `- item`
  // lines under it fill. That is how `sources:` is written.
  let listKey: string | null = null;
  for (const line of header!.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const trimmed = line.trim();
    if (listKey && trimmed.startsWith("- ")) {
      (fields[listKey] as string[]).push(String(parseValue(trimmed.slice(2))));
      continue;
    }
    const at = line.indexOf(":");
    if (at === -1) throw new Error(`${file}: cannot read frontmatter line "${line}"`);
    const key = line.slice(0, at).trim();
    const raw = line.slice(at + 1).trim();
    if (!raw) {
      fields[key] = [];
      listKey = key;
      continue;
    }
    fields[key] = parseValue(raw);
    listKey = null;
  }

  const parsed = postFrontmatter.safeParse(fields);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    throw new Error(`${file}: ${problems.join("; ")}`);
  }
  const content = body!.trim();
  if (!content) throw new Error(`${file}: the post has no body`);
  return { ...parsed.data, content, file };
}

/** Every post, newest first. Throws at build time on a malformed file. */
export function readPosts(): PostFile[] {
  let names: string[];
  try {
    names = readdirSync(DIR).filter((n) => n.endsWith(".md"));
  } catch {
    return [];
  }

  const posts = names.map((name) =>
    parsePost(readFileSync(path.join(DIR, name), "utf8"), `content/blog/${name}`),
  );

  const seen = new Map<string, string>();
  for (const post of posts) {
    const clash = seen.get(post.slug);
    if (clash) throw new Error(`Duplicate slug "${post.slug}" in ${clash} and ${post.file}`);
    seen.set(post.slug, post.file);
  }

  return posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
