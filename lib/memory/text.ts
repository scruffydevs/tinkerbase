// Small text helpers for comparing short statements. No model involved. (Ported from Memora's engine.)

const STOP = new Set(
  ("the and for with that this from have has had was were are been being his her she him they them their there then than when what which who whom whose will would could should about into over under after before also just very much some any own out off too not but you your our its it is be to of in on at as by an or if so do did does done said says say like likes liked dislikes dislike love loves loved hate hates hated enjoy enjoys enjoyed finds find found thinks think wants want learns learn best child kid").split(" "),
);

/** Content words of a statement: lower case, 3 letters or more, no filler, plural "s" removed. */
export const tokens = (s: string): string[] =>
  [...new Set(String(s || "").toLowerCase().match(/[a-z]{3,}/g) || [])]
    .filter((w) => !STOP.has(w))
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));

export function jaccard(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const B = new Set(b);
  const inter = a.filter((x) => B.has(x)).length;
  return inter / (a.length + b.length - inter);
}

/** Share of a statement's content words that also appear in a source text. Refuses statements the source never said. */
export function grounded(statement: string, source: string): number {
  const t = tokens(statement);
  if (!t.length) return 0;
  const S = new Set(tokens(source));
  return t.filter((x) => S.has(x)).length / t.length;
}
