# Keeping an eye on the blog

Every Monday morning an automated writer drafts a post, checks it, and
**publishes it to the live site by itself**. Nobody approves it first. That is
deliberate.

So the job is not approving posts. It is reading what went out, and knowing how
to pull one down. Five minutes a week.

---

## Where to look

**The post itself:** https://www.upsuremedia.com/blog — the newest one is at
the top, dated that Monday.

**What the writer did:** the repository's **Pull requests** tab, filtered to
Closed, at
https://github.com/thesagarkathrotiyashow/upsure_media/pulls?q=is%3Apr+is%3Aclosed
Each merged pull request carries the writer's own report: which topic it took,
how it scored itself, what it could not verify, and every source it used. Read
that if a post looks off.

**If a post did not publish:** look for an **open** pull request titled
`[needs review]`. That means the writer stopped on purpose — CI failed, it
scored its own draft below the bar, or it could not verify something. It will
say which. Nothing is live, and nothing is broken.

---

## What to check in a new post

Read it as a customer would, then two specific things:

**The claims about platforms.** Blinkit, Zepto, Amazon and the rest change
their seller rules often, and the writer cannot always open those portals. Open
the links in the **Sources** list at the bottom of the post and check they
still say what the post says.

**Anything that sounds like a number.** There should be none that are not
quoted from a linked source. A bare "brands see faster growth" is a problem —
the system is built to refuse those, so one appearing means something slipped.

If both are fine, the post is fine.

---

## Taking a post down

Two commands, and it is gone on the next deploy:

```
git revert <merge-sha>
git push
```

The merge SHA is on the closed pull request. Afterwards, set that topic back to
`ready` in `content/blog/queue.yml` if it is worth rewriting.

If you would rather not touch git, close the tab and ask whoever maintains the
site — the revert is a one-liner for them too.

---

## What protects you, and what does not

**Guaranteed by the system:**

- No unverified figure can publish. The writer is not permitted to mark its own
  numbers as checked.
- A post with a broken cover image cannot publish.
- Posts about platform rules cannot publish without linked sources.
- Topics outside the editorial charter cannot publish at all.
- If the writer is unsure, it holds the post rather than publishing it.

**Not guaranteed:**

- That a claim with no number in it is correct.
- That the tone is right for a particular client or moment.

Those are what your five minutes are for.

---

## Turning it off

If you want posts to wait for approval again, that is a one-line change to the
scheduled task: it stops merging and leaves each pull request open for a human.
The routine is at
https://claude.ai/code/routines/trig_017fVoKuwqK7UqNjhzvXK2H6 — you can also
pause it there entirely.
