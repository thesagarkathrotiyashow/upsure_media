# Approving a blog post

Every Monday morning, an automated writer drafts one blog post for the Upsure
Media site and opens it as a **pull request** on GitHub. Nothing goes live until
a person approves it. That person is you. This is the whole job.

You do **not** need to be technical. You need a GitHub account with access to
the repository, and about five minutes.

---

## Where the post appears

1. Go to the repository: **https://github.com/thesagarkathrotiyashow/upsure_media**
2. Click the **Pull requests** tab near the top.
3. You will see an open pull request titled with the post's headline, for
   example *"What a Blinkit listing needs before it will sell"*.

If the title starts with **`[needs review]`**, the automated writer flagged it
as not fully meeting the standard — read it extra carefully, or send it back.

---

## How to read it

Open the pull request. Two things matter:

**The description.** The writer fills in a summary: which topic it took, how it
scored itself against the editorial standard, the sources it used, and anything
it could not resolve. Read this first — it tells you where to look hardest.

**The post itself.** Click the **Files changed** tab. The new post is a file
under `content/blog/`. Read it as a reader would. Ask yourself:

- Would a D2C or FMCG brand owner find this useful, or is it generic?
- Does anything sound like a made-up statistic or a fake client result? There
  should be no unverified numbers at all. If you see one, that is a problem.
- Does it sound like Upsure, not like a textbook?

You can also preview how it will look: every pull request gets a **Vercel
preview link** (a bot posts it as a comment). Click it to see the post rendered
on a real page before it goes live.

---

## The three things you can do

**Approve and publish.** If it is good, click the green **Merge pull request**
button, then **Confirm merge**. The post goes live on the website within a
couple of minutes. Done.

**Ask for a change.** If something is wrong but fixable, write a comment saying
what, and leave it open. (Right now, changes are made by a person — the writer
does not revise an existing pull request on its own.)

**Reject it.** If the post should not run at all, click **Close pull request**.
Nothing is published and nothing breaks. The topic can be rewritten another
week.

---

## What you are protected from

You cannot accidentally publish a bad number. The system refuses to publish any
figure — a price, a percentage, a growth claim — unless a person has explicitly
marked it as checked. The automated writer is **not allowed** to mark its own
numbers as checked. So if a post needs a statistic, it is written as a quote
from a named source you can click, never as a bare claim.

You also cannot be bypassed. The writer is barred from publishing anything
itself. A post reaches the website one way only: you click merge.

---

## If no pull request appears one week

That is usually fine. It means the topic list ran out, and the writer correctly
did nothing rather than invent a weak post. Tell whoever manages the topic
queue (`content/blog/queue.yml` in the repository) to add more topics.

If you think it should have run and did not, the routine's status is here:
**https://claude.ai/code/routines/trig_017fVoKuwqK7UqNjhzvXK2H6**
