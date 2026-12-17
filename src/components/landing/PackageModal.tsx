import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CONTACT, type PackageConfig } from "./data";
import { ArrowRightIcon, CheckIcon, CloseIcon, PhoneIcon } from "./Icons";

interface PackageModalProps {
  pkg: PackageConfig | null;
  onClose: () => void;
}

export default function PackageModal({ pkg, onClose }: PackageModalProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (!pkg) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pkg, onClose]);

  if (!pkg) return null;

  const base = `packages.items.${pkg.id}`;
  const syllabus = t(`${base}.syllabus`, { returnObjects: true }) as {
    title: string;
    detail: string;
  }[];
  const portalAccess = t(`${base}.portalAccess`, { returnObjects: true }) as string[];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-forest-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-slate-200 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-forest-900 text-white px-6 sm:px-8 py-6 flex items-start justify-between gap-4 border-b border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-400">
                {t(`${base}.subtitle`)}
              </span>
              {pkg.hasBadge && (
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-brand-500/20 border border-brand-400/35 text-brand-400">
                  {t(`${base}.badge`)}
                </span>
              )}
            </div>
            <h3 id="package-modal-title" className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {t(`${base}.name`)}
            </h3>
            <p className="text-sm text-white/70 mt-1.5">{t(`${base}.durationNote`)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("packages.modal.closeLabel")}
            className="shrink-0 w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-7">
          <div>
            <p className="text-slate-600 leading-relaxed text-[15px]">{t(`${base}.summary`)}</p>
            <div className="mt-4 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-sm text-forest-900">
              <span className="font-semibold text-brand-700">{t("packages.modal.bestFor")}</span>{" "}
              {t(`${base}.idealFor`)}
            </div>
          </div>

          {/* Syllabus */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 mb-4">
              {t("packages.modal.syllabusHeading")}
            </h4>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {syllabus.map((item, idx) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-canvas border border-slate-200/70"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-[11px] font-semibold text-brand-600">
                      0{idx + 1}
                    </span>
                    <span className="font-display font-bold text-sm text-ink">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Included Portal Access */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 mb-3">
              {t("packages.modal.portalHeading")}
            </h4>
            <div className="flex flex-wrap gap-2">
              {portalAccess.map((feature) => (
                <span
                  key={feature}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  <CheckIcon className="w-3.5 h-3.5 text-brand-600" />
                  {feature}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/register");
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {t("packages.modal.enrollNow")}
              <ArrowRightIcon className="w-4 h-4" />
            </button>
            <a
              href={CONTACT.phoneHref}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-200 hover:border-brand-600 text-ink hover:text-brand-700 font-semibold text-sm transition-colors"
            >
              <PhoneIcon className="w-4 h-4" />
              {t("packages.modal.askFees", { phone: t("common.phoneDisplay") })}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
