export type Lang = "fr" | "ar";
export const LANGS: Lang[] = ["fr", "ar"];
export const LANG_COOKIE = "paracos_lang";

export function parseLang(value: string | undefined | null): Lang {
  return value === "ar" ? "ar" : "fr";
}

export function dirOf(lang: Lang): "ltr" | "rtl" {
  return lang === "ar" ? "rtl" : "ltr";
}

/** Locale for dates; digits stay Latin in both, as is usual in Algeria. */
export function localeOf(lang: Lang) {
  return lang === "ar" ? "ar-DZ-u-nu-latn" : "fr-DZ";
}
