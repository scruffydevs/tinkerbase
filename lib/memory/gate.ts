// The Gate (rules version). Masks names, places, dates and contact details before any text goes to a model.
// Tier 0 memories are never passed in at all. (Ported from Memora.)

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*";
const DATE_RE = new RegExp(
  [
    "\\b\\d{4}-\\d{2}-\\d{2}\\b",
    "\\b\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}\\b",
    `\\b\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH}(?:\\s+\\d{4})?\\b`,
    `\\b${MONTH}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?\\b`,
  ].join("|"),
  "gi",
);
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const PHONE_RE = /\+?\d[\d\s-]{8,}\d/g;

export type Gate = { mask: (text: string) => string; unmask: (text: string) => string; masked: () => number };

export function createGate({ people = [], places = [] }: { people?: string[]; places?: string[] } = {}): Gate {
  const termToPh = new Map<string, string>();
  const reverse = new Map<string, string>();
  let count = 0;

  people.filter(Boolean).forEach((name, i) => {
    const ph = `PERSON_${i + 1}`;
    reverse.set(ph, name);
    termToPh.set(name.trim().toLowerCase(), ph);
    name.split(/\s+/).forEach((part) => part.length > 2 && termToPh.set(part.toLowerCase(), ph));
  });
  places.filter(Boolean).forEach((place, i) => {
    const ph = `PLACE_${i + 1}`;
    reverse.set(ph, place);
    termToPh.set(place.trim().toLowerCase(), ph);
  });

  const alts = [...termToPh.keys()].sort((a, b) => b.length - a.length).map(esc);
  const nameRe = alts.length ? new RegExp(`\\b(${alts.join("|")})\\b`, "gi") : null;

  function mask(text: string): string {
    let out = String(text);
    if (nameRe) {
      out = out.replace(nameRe, (m) => {
        count++;
        return termToPh.get(m.toLowerCase()) ?? m;
      });
    }
    out = out.replace(EMAIL_RE, () => (count++, "EMAIL"));
    out = out.replace(PHONE_RE, () => (count++, "PHONE"));
    out = out.replace(DATE_RE, () => (count++, "DATE"));
    return out;
  }

  function unmask(text: string): string {
    return String(text).replace(/\b(PERSON|PLACE)_\d+\b/g, (m) => reverse.get(m) ?? m);
  }

  return { mask, unmask, masked: () => count };
}
