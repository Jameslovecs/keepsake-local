export const categories = [
  "All documents",
  "Identity",
  "Immigration",
  "Insurance",
  "Financial",
  "Other",
];
export function classify(text) {
  const t = text.toLowerCase();
  if (
    /employment authorization|\bead\b|\bh[ -]?1b\b|\bvisa\b|uscis|i-797/.test(t)
  )
    return "Immigration";
  if (/insurance|policy number|insured|coverage/.test(t)) return "Insurance";
  if (/passport|driver.?s licen[cs]e|identity card/.test(t)) return "Identity";
  if (
    /credit card|bank statement|account balance|mastercard|american express/.test(
      t,
    )
  )
    return "Financial";
  return "Other";
}
export function matches(doc, query) {
  const haystack = [doc.name, doc.category, doc.text, doc.notes]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}
