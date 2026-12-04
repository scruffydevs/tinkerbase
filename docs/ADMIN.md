# Team console (admin dashboard)

A backend showcase: what the platform collects and does for each child, in one place. It shows **made-up data only**.

## How to reach it

Add `/admin` to the end of the site address, for example `https://your-domain/admin`. **Nothing on the public site links to it**, it isn't in the header, footer or any menu, and the page tells search engines not to index it (`noindex, nofollow`).

## Sign-in is bypassed (on purpose, for now)

The sign-in screen is there so the flow is visible, but **any entry works, even an empty form**. It is not security. Before this dashboard ever shows real data you need:

1. Real authentication (accounts, hashed passwords or single sign-on, two-step sign-in).
2. Roles, so only the people who need child data can see it.
3. Server-side checks on every request. A hidden address is not protection.
4. Audit logging of who looked at what.

Until then, keep it pointed at synthetic data. It deliberately does **not** read the real waitlist or school enquiries (`data/*.jsonl`).

## What is in it

| Area | What it shows |
|---|---|
| **Overview** | Children, boxes delivered, parts reused, memories waiting for a parent, memory counts by state and privacy tier, recent activity, and a table of all children. |
| **Child file** | The raw facts a parent entered, each with its privacy tier. |
| **Family and consent** | Parent details, recorded consent, and what the platform may do with the data. |
| **Inventory** | Parts in the child's lab (built from delivered boxes, never typed), projects ready to build, lost or broken parts, and a preview of the next box. |
| **Boxes** | Every box: what shipped, what was reused, and replacements for lost parts. |
| **Web** | A graph of the child: interests, struggles, strengths, projects and parts, and how they connect. Hover or click a point. |
| **Memory** | What is waiting for a parent, what the mentor learned (with trust, source, history and events), and what was replaced, rejected or forgotten. Confirm, reject, mark helpful, or forget. |
| **Chats** | The conversations, with what the memory engine did with each line and which memories the mentor used. |
| **Data and log** | A table of every kind of data collected, where it comes from, its privacy tier and whether an AI can see it, then the full activity log. |
| **Export** | Downloads everything about one child as JSON. |
| **Memory engine** | A live view of the pipeline: mask, read, reconcile, write, rank, prompt. Runs on a copy until you press "Save". |

## Where the data comes from

`lib/admin/data.ts` builds six example children. Their memories are produced by the real memory engine (`lib/memory`) from scripted chats, so trust scores, review states and the activity log are genuine engine output. Boxes and inventory use the product's rule: each box ships only what the child's lab doesn't already have, and a lost part is replaced in the next box that needs it.

Changes made in the console (confirm, reject, forget, engine "Save") live in the page only and reset when it reloads.

## Tests

`npm run test:memory` runs the memory engine tests and the admin data tests (private details never reach a model, boxes ship only what is new, lost parts are replaced, and more).

## Connecting real data later

Replace `buildAdminData()` with calls to a protected API that reads the database. The screens take plain data, so they won't change much. Do that only after the sign-in work above.
