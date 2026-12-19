import { enDictionary } from "./en";
import { hiDictionary } from "./hi";
import { SUPPORTED_LANGUAGES, type Dictionary, type LaunchLocale } from "./types";

export { SUPPORTED_LANGUAGES, type Dictionary, type LaunchLocale };

export function resolveLaunchLocale(code?: string): LaunchLocale {
  if (!code) return "hi";
  if (code === "en") return "en";
  if (code === "hi") return "hi";
  const matched = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  return matched?.fallback ?? "hi";
}

export function getDictionary(code?: string): Dictionary {
  const locale = resolveLaunchLocale(code);
  return locale === "en" ? enDictionary : hiDictionary;
}
