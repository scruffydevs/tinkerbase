import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

// Waitlist sign-ups. Each one is appended to data/waitlist.jsonl on this server, and also POSTed to WAITLIST_WEBHOOK_URL
// when that is set (for example a Google Apps Script or Formspree endpoint), which is the safer place to keep them on hosts
// whose disk is wiped on each deploy.

const AGES = ["8-9", "10-11", "12-14", "15+"];
const INTERESTS = ["Science", "Electronics", "Robotics", "Engineering"];
const SOURCES = ["waitlist", "signup"];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return Response.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }

  // Hidden field that real people leave empty; bots fill it. Pretend it worked.
  if (typeof body.website === "string" && body.website.trim() !== "") return Response.json({ ok: true });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const city = typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
  const childAge = typeof body.childAge === "string" && AGES.includes(body.childAge) ? body.childAge : "";

  if (!EMAIL.test(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (body.consent !== true) return Response.json({ error: "Please tick the box so we can email you." }, { status: 400 });

  const interests = Array.isArray(body.interests) ? body.interests.filter((i): i is string => typeof i === "string" && INTERESTS.includes(i)) : [];
  const source = typeof body.source === "string" && SOURCES.includes(body.source) ? body.source : "waitlist";
  const entry = { email, name, childAge, city, interests, source, at: new Date().toISOString() };
  let saved = false;

  try {
    const dir = path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "waitlist.jsonl"), JSON.stringify(entry) + "\n", "utf8");
    saved = true;
  } catch {
    // The disk may be read-only on some hosts; the webhook below can still keep the sign-up.
  }

  const hook = process.env.WAITLIST_WEBHOOK_URL;
  if (hook) {
    try {
      const res = await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (res.ok) saved = true;
    } catch {
      // Keep going: the file copy may still have worked.
    }
  }

  if (!saved) return Response.json({ error: "We couldn't save that just now. Please try again." }, { status: 500 });
  return Response.json({ ok: true });
}
