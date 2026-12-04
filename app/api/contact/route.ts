import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

// Enquiries from schools and institutions. Each one is appended to data/contact.jsonl on this server, and also POSTed to
// CONTACT_WEBHOOK_URL when that is set, which is the safer place to keep them on hosts whose disk is wiped on each deploy.

const TYPES = ["School", "Tinkering lab", "College", "After-school centre", "NGO or CSR", "Company", "Other"];
const SIZES = ["Under 30", "30 to 100", "100 to 500", "500+"];
const INTERESTS = ["Workshop", "Term programme", "Lab partnership", "Teacher training", "Not sure yet"];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const pick = (v: unknown, list: string[]) => (typeof v === "string" && list.includes(v) ? v : "");

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return Response.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }

  // Honeypot field: people leave it empty, bots fill it.
  if (typeof body.website === "string" && body.website.trim() !== "") return Response.json({ ok: true });

  const entry = {
    name: str(body.name, 80),
    role: str(body.role, 80),
    organisation: str(body.organisation, 120),
    type: pick(body.type, TYPES),
    size: pick(body.size, SIZES),
    interest: pick(body.interest, INTERESTS),
    email: str(body.email, 200).toLowerCase(),
    phone: str(body.phone, 20).replace(/[^\d+\-\s]/g, ""),
    city: str(body.city, 80),
    message: str(body.message, 1500),
    at: new Date().toISOString(),
  };

  if (!entry.name) return Response.json({ error: "Please tell us your name." }, { status: 400 });
  if (!entry.organisation) return Response.json({ error: "Please tell us your school or organisation." }, { status: 400 });
  if (!EMAIL.test(entry.email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (body.consent !== true) return Response.json({ error: "Please tick the box so we can reply to you." }, { status: 400 });

  let saved = false;
  try {
    const dir = path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "contact.jsonl"), JSON.stringify(entry) + "\n", "utf8");
    saved = true;
  } catch {
    // The disk may be read-only on some hosts; the webhook below can still keep the enquiry.
  }

  const hook = process.env.CONTACT_WEBHOOK_URL;
  if (hook) {
    try {
      const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry) });
      if (res.ok) saved = true;
    } catch {
      // Keep going: the file copy may still have worked.
    }
  }

  if (!saved) return Response.json({ error: "We couldn't send that just now. Please try again." }, { status: 500 });
  return Response.json({ ok: true });
}
