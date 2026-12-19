import { enDictionary } from "./en";
import { hiDictionary } from "./hi";
import { REGIONAL_DICTIONARIES } from "./regional";
import { SUPPORTED_LANGUAGES, type Dictionary, type LaunchLocale } from "./types";

export { SUPPORTED_LANGUAGES, type Dictionary, type LaunchLocale };

export function resolveLaunchLocale(code?: string): LaunchLocale {
  if (!code) return "en";
  if (code === "hi") return "hi";
  if (code === "en") return "en";
  const matched = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  return matched?.fallback ?? "en";
}

export function getDictionary(code?: string): Dictionary {
  if (code && REGIONAL_DICTIONARIES[code]) {
    return REGIONAL_DICTIONARIES[code];
  }
  const locale = resolveLaunchLocale(code);
  return locale === "hi" ? hiDictionary : enDictionary;
}
