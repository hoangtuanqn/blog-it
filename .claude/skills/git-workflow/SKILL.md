---
name: git-workflow
description: How to create branches, commit and open PRs in the blog-it repo (Next.js frontend + Express backend). Use for EVERY task that changes files (feature, fix, refactor, docs, chore) before the first edit and at every commit.
---

# Git workflow

Remote: `origin` = `https://github.com/hoangtuanqn/blog-it.git`, default branch `main`.

## 1. One task = one branch

Before editing anything:

```
git checkout main && git pull
git checkout -b <type>/<short-kebab-description>
```

- Branch type = commit type: `feat/`, `fix/`, `refactor/`, `docs/`, `chore/`, `test/`, `perf/`, `style/`.
- Name: 2-5 English words, lowercase, hyphens: `feat/post-reading-progress`, `fix/sitemap-lastmod`.
- Never commit on `main`. Never reuse a merged branch for a new task.
- If the task depends on an unmerged branch, branch from that one and say so in the PR.
- Exception, one time only: the very first import of the project (repo bootstrap) is committed directly on `main`, in small commits. After that, the rules above apply.

## 2. Commit as small as possible

- One logical change per commit: a new file, one fix, one rename, one migration. If the message needs "and", split it.
- Stage explicitly (`git add <files>`), never `git add -A` blindly. Check `git status` and `git diff --staged` first.
- Commit as you go, do not batch a whole task into one commit.
- Renames/moves in their own commit, separate from edits.

## 3. Message format

```
<type>: <subject>
```

- Types: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `perf`, `style`, `build`, `ci`.
- English only. No Vietnamese, no emoji.
- Imperative, lowercase, no trailing period, at most 72 characters: `fix: escape json-ld in post page`.
- Concise: say what changed, not how. No body unless the reason is not obvious (then 1-3 short lines).
- Optional scope when it adds clarity. Scopes used here: `frontend`, `backend`, `seo`, `content`, `skills`: `feat(backend): add posts list endpoint`, `docs(content): rewrite uuid post`.
- Blog post text changes use `docs(content)`; code that renders posts uses `feat`/`fix` with `frontend`.
- Never add `Co-Authored-By`, "Generated with", or any AI attribution.

Good: `feat(frontend): add category page`, `fix(backend): return 404 for unknown slug`, `chore: ignore next build output`.
Bad: `update stuff`, `fix bug`, `Feat: Thêm trang mới`, `feat: add page and fix seo and refactor api`.

## 4. Pull requests

- One PR per branch, opened only when the task is done. Title follows the commit style (English). Body: 2-5 short English bullets (what, why, how it was verified, anything not verified).
- Push with `git push -u origin HEAD`. Do not force-push shared branches.
- Default (see `publish-flow`): after the change is verified, merge the PR and deploy without asking, unless the user says not to. When asked to merge several PRs, merge in dependency order and resolve conflicts by keeping both sides.
- Never commit: `.env*`, `backend/setup.sql` (contains the database password), `node_modules/`, `.next/`, `*.tsbuildinfo`, build output, personal paths, IPs, keys or passwords.

## 5. Checklist before every commit

1. On a task branch (not `main`), unless bootstrapping the repo.
2. Only the files of this change are staged.
3. Message matches `<type>: <subject>`, English, <= 72 chars.
4. No secrets or personal data in the diff (`git diff --staged | grep -i "password\|secret\|key"`).
