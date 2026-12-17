import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import si from "./locales/si.json";

export type SupportedLang = "en" | "si";
export const LANGUAGE_STORAGE_KEY = "DDS_LANGUAGE";

function getInitialLanguage(): SupportedLang {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === "si" || saved === "en") return saved;
  } catch {
    // ignore storage errors
  }
  return "en";
}

function syncDocumentMeta(lang: string) {
  const normalized: SupportedLang = lang === "si" ? "si" : "en";
  if (typeof document !== "undefined") {
    document.documentElement.lang = normalized;
    document.title = i18n.t("common.pageTitle", { lng: normalized });
  }
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    si: { translation: si },
  },
  lng: getInitialLanguage(),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

syncDocumentMeta(i18n.language);

i18n.on("languageChanged", (lng) => {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng === "si" ? "si" : "en");
  } catch {
    // ignore storage errors
  }
  syncDocumentMeta(lng);
});

export default i18n;
