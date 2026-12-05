export type LegalId = "impressum" | "datenschutz" | "agb" | "widerruf" | "newsletter";
export type LegalDocument = {
  readonly approved: true;
  readonly reviewedOn: string;
  readonly sections: readonly { readonly heading: string; readonly paragraphs: readonly string[] }[];
};
export type BodyQuestLegal = Readonly<Record<LegalId, LegalDocument | null>>;
export type LegalLink = { id: LegalId; label: string; href: `/rechtliches/${LegalId}` };
export type LegalPage = LegalLink & LegalDocument;
export const bodyquestLegal: BodyQuestLegal;
export function findLegalPage(id: unknown, content?: BodyQuestLegal): LegalPage | null;
export function visibleLegalLinks(content?: BodyQuestLegal): LegalLink[];
