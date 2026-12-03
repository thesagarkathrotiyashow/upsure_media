import Link from "next/link";

import { CATEGORY_SERVICES } from "@/content/data";
import type { Category, Post } from "@/content/types";

import { CtaBand } from "@/components/layout/cta-band";
import { BlockImage } from "@/components/blocks/block-image";
import { SectionHeader } from "@/components/blocks/section-header";
import { PostCard } from "@/components/cards/post-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Prose } from "@/components/ui/prose";
import { ReadingLayout } from "@/components/ui/reading-layout";
import { Section } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { TextLink } from "@/components/ui/text-link";
import { NewsletterForm } from "@/features/newsletter/newsletter-form";
import { getGlobals, getPosts, getServices } from "@/lib/queries";
import { getSiteUrl } from "@/lib/site";
import { formatDate, readingTime } from "@/lib/text";
import { isDoc } from "@/lib/relations";

export async function PostView({ post }: { post: Post }) {
  const category = isDoc(post.category) ? (post.category as Category) : null;
  const author = isDoc(post.author) ? post.author : null;
  const explicitRelated = (post.related ?? []).filter((p): p is Post => isDoc(p));
  const related = explicitRelated.length
    ? explicitRelated
    : (await getPosts({ limit: 3, category: category?.slug, exclude: post.id })).docs;
  const relatedSlugs = (category && CATEGORY_SERVICES[category.slug]) || [];
  const relatedServices = (await getServices()).filter((s) => relatedSlugs.includes(s.slug));
  const { footer, settings } = await getGlobals();
  const newsletter = footer.newsletter;
  const bodyText = post.content.replace(/[#>*\-]/g, " ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Organization", name: author?.name ?? "Upsure Media" },
    publisher: { "@type": "Organization", name: "Upsure Media" },
    mainEntityOfPage: `${getSiteUrl()}/blog/${post.slug}`,
    image: isDoc(post.cover) ? post.cover?.url : undefined,
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* The header, cover and body all sit on one max-w-5xl measure, so the
          page reads as a single document rather than a narrow strip. */}
      <Section grid padding="tight" className="pt-10">
        <Container className="mx-auto flex max-w-5xl flex-col gap-6">
          <Eyebrow>
            <Link href="/blog" className="hover:text-teal">
              Insights
            </Link>
          </Eyebrow>
          <div className="flex flex-wrap gap-2">
            {category && <Tag tone="teal">{category.title}</Tag>}
            {(post.tags ?? [])
              .filter((t) => t.tag.toLowerCase() !== category?.title.toLowerCase())
              .map((t) => (
                <Tag key={t.id ?? t.tag}>{t.tag}</Tag>
              ))}
          </div>
          <Heading as="h1" size="h1">
            {post.title}
          </Heading>
          <p className="text-lead text-ink-2">{post.excerpt}</p>
          <p className="flex flex-wrap gap-x-3 text-small text-muted">
            {author && <span className="font-medium text-ink">{author.name}</span>}
            <span>·</span>
            <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
            <span>·</span>
            <span>{readingTime(bodyText)}</span>
          </p>
        </Container>
        {/* Narrower and shallower than the text measure above it: the cover
            sets the subject, it is not the reason anyone opened the page. */}
        <Container className="mx-auto mt-10 max-w-4xl">
          <BlockImage
            media={post.cover}
            size="hero"
            sizes="(min-width: 1280px) 768px, 100vw"
            aspect="aspect-[16/7]"
            priority
            className="rounded-xl"
          />
        </Container>
      </Section>

      <Section tone="white" padding="tight">
        <ReadingLayout
          source={post.content}
          aside={
            <div className="rounded-lg border border-line bg-paper-2 p-5">
              <p className="font-semibold text-ink">Got a brand to grow?</p>
              <p className="mt-1.5 text-small text-ink-2">
                Tell us where you are stuck. We will come back with a plan.
              </p>
              <Button
                href="/start-a-project"
                variant="solid"
                tone="teal"
                className="mt-4 w-full"
                withArrow
              >
                Start a project
              </Button>
            </div>
          }
        >
          <Prose data={post.content} />
        </ReadingLayout>
      </Section>

      {/* Sources, then who wrote this, then the ask. On a blog nobody signs off
          by hand, the sources are what a claim rests on, so they are a block of
          their own rather than links buried in a paragraph. */}
      {(post.sources ?? []).length > 0 && (
        <Section tone="white" padding="tight">
          <Container className="mx-auto max-w-5xl">
            <div className="lg:ml-72">
              <h2 className="text-h3 font-semibold">Sources</h2>
              <ol className="mt-4 flex flex-col gap-2.5">
                {(post.sources ?? []).map((source, i) => (
                  <li key={source.url} className="flex gap-3 text-small">
                    <span className="shrink-0 text-muted tabular-nums">{i + 1}.</span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-ink-2 underline decoration-line underline-offset-4 hover:text-teal hover:decoration-teal"
                    >
                      {source.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </Container>
        </Section>
      )}

      <Section tone="white" padding="tight">
        <Container className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-line bg-paper-2 p-6 md:p-8 lg:ml-72">
            <Eyebrow>About {settings.name}</Eyebrow>
            {/* Read from globals so this and the footer cannot drift apart. */}
            <p className="mt-3 text-ink-2">{footer.description}</p>
            <p className="mt-3 text-small text-muted">
              {settings.tagline}. Based in {settings.city}.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
              <TextLink href="/services" tone="teal" arrowWidth={30}>
                What we do
              </TextLink>
              <TextLink href="/about" tone="teal" arrowWidth={30}>
                About the team
              </TextLink>
            </div>
          </div>
        </Container>
      </Section>

      {/* The site band, moved up from below the related posts: it belongs where
          the reader has just finished, not after three more cards. */}
      <CtaBand />

      {relatedServices.length > 0 && (
        <Section tone="paper" padding="tight">
          <Container className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <h2 className="text-h3 font-semibold">Related services</h2>
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {relatedServices.map((r) => (
                <li key={r.id}>
                  <TextLink href={`/services/${r.slug}`} tone="teal" arrowWidth={34}>
                    {r.title}
                  </TextLink>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <Section tone="teal-ink" padding="tight">
        <Container className="grid gap-8 lg:grid-cols-2 lg:items-end">
          <div className="flex flex-col gap-3">
            <Eyebrow tone="paper">The Upshot</Eyebrow>
            <Heading as="h2" size="h2">
              {newsletter?.heading ?? "Subscribe to The Upshot"}
            </Heading>
            {/* Read from globals rather than repeated here, so the footer and
                this block cannot drift into two different taglines. */}
            <p className="text-paper/75">{newsletter?.text}</p>
          </div>
          <NewsletterForm source={`blog/${post.slug}`} tone="paper" />
        </Container>
      </Section>

      {related.length > 0 && (
        <Section>
          <Container className="flex flex-col gap-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeader eyebrow="More insights" heading="Keep reading" />
              <Button href="/blog" variant="ghost" withArrow>
                All insights
              </Button>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {related.slice(0, 3).map((p) => (
                <li key={p.id}>
                  <PostCard post={p} compact />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}
    </article>
  );
}
