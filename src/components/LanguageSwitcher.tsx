import React from "react";
import { useTranslation } from "react-i18next";

type SwitcherVariant = "light" | "dark" | "compact";

interface LanguageSwitcherProps {
  variant?: SwitcherVariant;
  className?: string;
}

export default function LanguageSwitcher({
  variant = "light",
  className = "",
}: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const activeLang = i18n.language?.startsWith("si") ? "si" : "en";

  const switchTo = (lang: "en" | "si") => {
    if (activeLang !== lang) {
      i18n.changeLanguage(lang);
    }
  };

  const containerStyles =
    variant === "dark"
      ? "bg-white/10 border-white/20"
      : variant === "compact"
      ? "bg-slate-200/70 border-slate-300/60"
      : "bg-slate-100 border-slate-200/90";

  const getBtnStyles = (isActive: boolean) => {
    if (isActive) {
      return variant === "dark"
        ? "bg-brand-400 text-forest-950 shadow-sm"
        : "bg-forest-900 text-white shadow-sm";
    }
    return variant === "dark"
      ? "text-white/80 hover:text-white"
      : "text-slate-600 hover:text-ink";
  };

  return (
    <div
      role="group"
      aria-label={t("common.switchLanguage")}
      className={`inline-flex items-center p-0.5 rounded-xl border shrink-0 ${containerStyles} ${className}`}
    >
      <button
        type="button"
        onClick={() => switchTo("si")}
        aria-pressed={activeLang === "si"}
        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold leading-none transition-all cursor-pointer whitespace-nowrap ${getBtnStyles(
          activeLang === "si"
        )}`}
      >
        සිංහල
      </button>
      <button
        type="button"
        onClick={() => switchTo("en")}
        aria-pressed={activeLang === "en"}
        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold leading-none transition-all cursor-pointer whitespace-nowrap ${getBtnStyles(
          activeLang === "en"
        )}`}
      >
        English
      </button>
    </div>
  );
}
