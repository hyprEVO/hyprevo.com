---
name: commit-message
description: >-
  Write a one-line commit message from the current git diff, in this repo's
  style. Use when the user asks for a commit message, a commit summary, or
  what to write for the current changes.
---

# Commit message

Reply with one commit message for the current diff. Do not stage, commit, or push.

## Read the change

Run these separately. On PowerShell, `&&` is invalid.

1. `git status`
2. `git diff` and `git diff --cached`
3. `git log -8 --oneline`

Base the message on the staged and unstaged diff, including untracked files that belong in the change. Ignore a file the user would not commit, such as `.env` or credentials, and say so in one sentence after the message.

## Write the message

One line. Lowercase. No conventional prefix (`feat:`, `fix:`). No period at the end.

Say what changed in plain speech. When the diff is two or three distinct changes, join them with commas or "and". Do not list files.

Match the recent log. Messages in this repo look like:

```
add footer, add mobile nav styles, UI tweaks
expand the roster and load a lighter feed the page can refresh itself
split games, ai, and tech into their own feeds, and show a fallback when an image is missing
```

Put the message in a single fenced block and nothing else. If there is nothing to commit, say that instead of inventing a message.
