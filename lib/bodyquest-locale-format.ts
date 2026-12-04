import type { HomeLanguage } from "./home-locale";

export function localizeBodyQuestText(language: HomeLanguage, template: string, values: Record<string, number | string>): string {
  const number = new Intl.NumberFormat(language);
  return template.replace(/\{(\w+)\}/g, (key, token: string) => {
    const value = values[token];
    return typeof value === "number" ? number.format(value) : (value ?? key);
  });
}
