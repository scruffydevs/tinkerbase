# TinkerBase

**Your child's first engineering lab.** TinkerBase is a monthly STEM kit subscription for kids about 10 to 14, starting in India. A flat plan plus inventory-aware pricing means families only get, and pay for, the parts a child doesn't already own, and an AI mentor guides every build.

This repo is the public landing page and waitlist.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Waitlist

Sign-ups go to `POST /api/waitlist`. Each one is appended to `data/waitlist.jsonl` (git-ignored, personal data). Many hosts wipe the disk on every deploy, so for real use set a webhook that stores the rows somewhere durable:

| Variable | What it does |
| --- | --- |
| `WAITLIST_WEBHOOK_URL` | Optional. Each sign-up is also POSTed here as JSON (`email`, `name`, `childAge`, `city`, `at`), for example a Google Apps Script or Formspree endpoint. |

## Stack

Next.js 16, React 19, Tailwind CSS 4, TypeScript.
