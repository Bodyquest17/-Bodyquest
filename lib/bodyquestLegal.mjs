const definitions = Object.freeze({
  impressum: "Impressum",
  datenschutz: "Datenschutz",
  agb: "AGB",
  widerruf: "Widerruf",
  newsletter: "Newsletter",
});

// Keep all entries null until the real operator approves the reviewed text.
// These documents are deliberately plain text, never raw HTML or remote URLs.
export const bodyquestLegal = Object.freeze({
  impressum: null,
  datenschutz: null,
  agb: null,
  widerruf: null,
  newsletter: null,
});

const hasText = value => typeof value === "string" && value.trim().length > 0;
const isDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};
const isApproved = doc =>
  doc?.approved === true &&
  isDate(doc.reviewedOn) &&
  Array.isArray(doc.sections) && doc.sections.length > 0 &&
  doc.sections.every(section => hasText(section?.heading) && Array.isArray(section?.paragraphs) &&
    section.paragraphs.length > 0 && section.paragraphs.every(hasText));

export function findLegalPage(id, content = bodyquestLegal) {
  if (typeof id !== "string" || !Object.hasOwn(definitions, id)) return null;
  const doc = content[id];
  if (!isApproved(doc)) return null;
  if (id === "newsletter" && !isApproved(content.datenschutz)) return null;
  return {id, label:definitions[id], href:`/rechtliches/${id}`, approved:true, reviewedOn:doc.reviewedOn, sections:doc.sections};
}

export function visibleLegalLinks(content = bodyquestLegal) {
  return Object.keys(definitions).flatMap(id => {
    const page = findLegalPage(id, content);
    return page ? [{id:page.id, label:page.label, href:page.href}] : [];
  });
}
