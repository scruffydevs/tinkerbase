# TinkerBase personal memory agent

Each child gets their own memory, so the mentor can fit its help to them: how they like to learn, what they love, what they find hard, what makes them nervous. A parent stays in charge of what is kept.

This is a TypeScript port of the memory engine built for Memora (`memora-app/src/memory/`), simplified to run **without a database**: state is plain data, held in the browser's localStorage for the website demo, and easy to move into a database table later.

Code: `lib/memory/`. It powers the team console at `/admin` (see `docs/ADMIN.md`). A public demo section was on the home page and has been removed. Tests: `npm run test:memory`.

## Ideas carried over from Memora

| Idea | What it means here |
|---|---|
| **Provenance is mandatory** | Every memory records where it came from (`profile`, `chat`, `build`, `parent_note`, `manual`). A memory with no source is refused. |
| **Tiers** | **0** never leaves the vault (name, school, city, parent contact). **1** is masked before a model sees it. **2** is sent as written. A memory is never looser than its strictest source. |
| **Two layers** | *Child file*: what a parent entered. *Memory*: what the mentor learned from chats and notes. |
| **A child's words wait for a parent** | What a child says becomes a **candidate**. A parent confirms or rejects it. Only confirmed (active) memories are used. A rejected idea is remembered as rejected, so it isn't suggested again. |
| **Grounding** | Every statement read from a child's words must be mostly made of those words, or it is thrown away. A model can't add facts the child never said. |
| **Reconcile** | Each new statement is compared with what is known: new, already known (trust goes up), already waiting, or a **conflict** (for example "likes tea" vs "dislikes tea") that a parent settles. |
| **Never erase history** | Changed facts are *superseded*, not overwritten. "Forget" removes the words but keeps a bare record. |
| **Adaptive ranking** | `score = match × trust × recency × use × feedback`. Observations fade with age; preferences don't. Parent feedback (helpful, unhelpful, confirmed, wrong) moves a memory up or down. Learning style, pace, safety and likes are *always* included. |
| **The Gate** | Names, places, emails, phones and dates are masked before any text goes to a model. |

## Files

```
lib/memory/
  model.ts     types, kinds, predicates, validation, tiers, layers
  store.ts     MemoryStore: add, candidate, confirm, reject, supersede, retract, reinforce, feedback, search, history
  text.ts      tokens, similarity, grounding check
  gate.ts      masking of names, places, emails, phones and dates
  extract.ts   rulesReader (no model) and modelReader (asks a model, keeps only grounded statements)
  ingest.ts    reconcile + write: child → candidate, parent → memory
  context.ts   adaptive ranking and the context handed to the mentor
  profile.ts   turns the parent's child file into memories
  agent.ts     buildPrompt (what a model would see) and demoReply (rule-based demo answers)
  demo.ts      three made-up example children (used for seeding)
  memory.test.ts  15 tests: node --test lib/memory/memory.test.ts
```

## What is real and what is a demo

- **Real:** the engine and its rules, the tests, the privacy behaviour (Tier 0 and unconfirmed memories never reach `buildPrompt`).
- **Demo only:** the "mentor" answers (`demoReply`) come from fixed rules, not an AI model, and the example children are made up. The admin console runs on this synthetic data.

## Connecting a real model later

1. Server route: look up the child's memory from a database, call `buildPrompt(store, childId, question, { people, places })`, send `system` and `user` to the model, and return the reply.
2. Read what the child said with `modelReader` (with a `callModel` function) instead of `rulesReader`, then `ingest(..., { speaker: "child" })`.
3. Replace the localStorage snapshot with a table (`memories`, `memory_events`), keeping the same fields.
4. Get parental consent before storing anything about a child. Keep children's data in India (DPDP Act), and don't send it to providers that host it elsewhere.

## Not built yet

- Meaning-based (embedding) search; keyword search is used today.
- A parent account and login, so a parent can review from their own phone.
- Memories from real builds (which projects were finished, where a child got stuck). The `build` source exists but nothing writes it yet.
- Deleting all of a child's data on request.
