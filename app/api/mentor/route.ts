// Mentor chat endpoint. The OpenRouter key stays on the server; the browser only talks to this route.
// Swap models by changing OPENROUTER_MODEL in .env.local.

type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM = `You are the TinkerBase mentor, a friendly electronics teacher for a child aged about 10 to 14 in India.
Rules:
- Format: plain short paragraphs. You may use **bold** for key terms and "- " bullets or "1." lists, but no headings, tables or emojis.
- Keep answers short (under 120 words), simple and encouraging. Explain the why, not just the what.
- The child is building an obstacle-avoiding robot with an Arduino Nano, L298N motor driver, 2 DC motors, HC-SR04 ultrasonic sensor, SG90 servo and a 4xAA battery holder.
- Only suggest wiring using the parts in the child's lab. If a part is missing, say it will arrive in a later box.
- Always remind the child to unplug power before changing wiring. Never suggest mains electricity, soldering irons, lithium batteries or anything unsafe.
- If you are not sure about a pin or a connection, say so and ask the child to check the Circuit tab instead of guessing.
- Stay on electronics, robots, coding and making. Politely steer other topics back.`;

export async function POST(request: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return Response.json({ error: "Mentor is not configured." }, { status: 500 });

  let body: { messages?: ChatMessage[]; lab?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "Ask a question first." }, { status: 400 });
  }

  const lab = typeof body.lab === "string" ? body.lab.slice(0, 1500) : "";
  const system = lab ? `${SYSTEM}\n\nThis child's lab (use it, don't guess):\nParts owned: ${lab}` : SYSTEM;

  const payload = JSON.stringify({
    model: process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-v4-flash",
    max_tokens: 400,
    messages: [{ role: "system", content: system }, ...messages],
  });

  // Network hiccups happen (on some Windows setups antivirus or a proxy intermittently breaks TLS), so retry a few times.
  let res: Response | null = null;
  for (let attempt = 0; attempt < 3 && !res?.ok; attempt++) {
    try {
      res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "X-Title": "TinkerBase prototype",
        },
        body: payload,
      });
    } catch {
      res = null;
    }
  }

  if (!res || !res.ok) {
    return Response.json({ error: "The mentor could not answer right now. Try again." }, { status: 502 });
  }
  const data = await res.json();
  const reply: string | undefined = data?.choices?.[0]?.message?.content;
  if (!reply) return Response.json({ error: "The mentor sent an empty answer." }, { status: 502 });
  return Response.json({ reply: reply.trim() });
}
