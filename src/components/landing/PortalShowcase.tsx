import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MOCK_QUIZ_CORRECT_INDEX } from "./data";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  FileTextIcon,
  PlayIcon,
  SparklesIcon,
} from "./Icons";

type TabId = "exams" | "videos" | "guide" | "ai";

const TAB_CONFIG: { id: TabId; icon: React.ReactNode }[] = [
  { id: "exams", icon: <FileTextIcon className="w-4 h-4" /> },
  { id: "videos", icon: <PlayIcon className="w-4 h-4" /> },
  { id: "guide", icon: <BookOpenIcon className="w-4 h-4" /> },
  { id: "ai", icon: <SparklesIcon className="w-4 h-4" /> },
];

export default function PortalShowcase() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>("exams");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const isCorrect = selectedOption === MOCK_QUIZ_CORRECT_INDEX;
  const options = t("portal.examDemo.options", { returnObjects: true }) as string[];
  const videos = t("portal.videosDemo.items", { returnObjects: true }) as {
    title: string;
    category: string;
    duration: string;
  }[];
  const guidePoints = t("portal.guideDemo.points", { returnObjects: true }) as string[];

  return (
    <section
      id="portal"
      className="relative bg-forest-950 text-white py-24 sm:py-28 overflow-hidden scroll-mt-16"
    >
      {/* Subtle Background Depth */}
      <div className="absolute inset-0 bg-grid-subtle opacity-50 pointer-events-none" />
      <div className="absolute -top-40 right-1/4 w-[520px] h-[520px] bg-brand-500/12 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-[420px] h-[420px] bg-emerald-400/8 rounded-full blur-[110px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
              <span className="w-5 h-[2px] bg-brand-400 rounded-full" />
              {t("portal.eyebrow")}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] mt-4">
              {t("portal.title")}
            </h2>
          </div>
          <p className="text-white/65 text-sm sm:text-base max-w-md leading-relaxed">
            {t("portal.description")}
          </p>
        </div>

        {/* Main Split Layout */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Tab List */}
          <div className="lg:col-span-4 space-y-2.5">
            {TAB_CONFIG.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                    active
                      ? "bg-white/10 border-brand-400/45 shadow-[0_10px_30px_rgba(0,0,0,0.2)]"
                      : "bg-white/[0.025] border-white/10 hover:bg-white/[0.06] hover:border-white/20"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      active ? "bg-brand-500 text-white" : "bg-white/10 text-brand-400"
                    }`}
                  >
                    {tab.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-base text-white">
                      {t(`portal.tabs.${tab.id}.label`)}
                    </div>
                    <p className="text-xs sm:text-sm text-white/60 mt-1">
                      {t(`portal.tabs.${tab.id}.shortDesc`)}
                    </p>
                  </div>
                </button>
              );
            })}

            <div className="pt-3">
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-400 hover:bg-emerald-300 text-forest-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                {t("portal.createAccountCta")}
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Interactive Preview Frame */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-white/15 bg-forest-900/90 backdrop-blur-xl shadow-2xl overflow-hidden">
              {/* Mock Browser Chrome */}
              <div className="px-5 py-3.5 border-b border-white/10 bg-black/20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-400/70" />
                </div>
                <div className="font-mono text-[11px] text-white/50 truncate">
                  diniru-portal / dashboard /{" "}
                  <span className="text-brand-400">{activeTab}</span>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                  {t("portal.livePreview")}
                </span>
              </div>

              {/* Panel Content */}
              <div className="p-6 sm:p-8 min-h-[370px] flex flex-col justify-center">
                {activeTab === "exams" && (
                  <div key="exams" className="animate-panel-fade space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-400">
                          {t("portal.examDemo.eyebrow")}
                        </div>
                        <h3 className="font-display font-semibold text-lg text-white mt-1">
                          {t("portal.examDemo.title")}
                        </h3>
                      </div>
                      <span className="font-mono text-xs px-3 py-1 rounded-full bg-white/10 text-white/80">
                        {t("portal.examDemo.counter")}
                      </span>
                    </div>

                    <p className="text-white/90 text-[15px] leading-relaxed bg-white/[0.04] border border-white/10 rounded-2xl p-4">
                      {t("portal.examDemo.question")}
                    </p>

                    <div className="grid sm:grid-cols-2 gap-3">
                      {options.map((opt, idx) => {
                        const chosen = selectedOption === idx;
                        const correctOpt = idx === MOCK_QUIZ_CORRECT_INDEX;
                        let style =
                          "bg-white/[0.04] border-white/12 text-white/80 hover:bg-white/[0.09] hover:border-white/25";
                        if (selectedOption !== null) {
                          if (correctOpt) {
                            style = "bg-brand-500/20 border-brand-400 text-white";
                          } else if (chosen) {
                            style = "bg-red-500/15 border-red-400/60 text-red-100";
                          } else {
                            style = "bg-white/[0.02] border-white/8 text-white/45";
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedOption(idx)}
                            className={`text-left p-3.5 rounded-xl border text-sm transition-all cursor-pointer flex items-start gap-3 ${style}`}
                          >
                            <span className="font-mono text-xs w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="leading-snug">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedOption !== null ? (
                      <div
                        className={`rounded-2xl p-4 border text-sm flex items-start justify-between gap-4 ${
                          isCorrect
                            ? "bg-brand-500/15 border-brand-400/40 text-emerald-100"
                            : "bg-amber-500/15 border-amber-400/40 text-amber-100"
                        }`}
                      >
                        <p className="leading-relaxed">
                          <span className="font-semibold">
                            {isCorrect
                              ? t("portal.examDemo.correctPrefix")
                              : t("portal.examDemo.wrongPrefix")}
                          </span>
                          {t("portal.examDemo.explanation")}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedOption(null)}
                          className="shrink-0 text-xs font-semibold underline underline-offset-4 text-white/80 hover:text-white cursor-pointer"
                        >
                          {t("portal.examDemo.reset")}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-white/50">{t("portal.examDemo.hint")}</p>
                    )}
                  </div>
                )}

                {activeTab === "videos" && (
                  <div key="videos" className="animate-panel-fade space-y-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-400">
                          {t("portal.videosDemo.eyebrow")}
                        </div>
                        <h3 className="font-display font-semibold text-lg text-white mt-1">
                          {t("portal.videosDemo.title")}
                        </h3>
                      </div>
                      <span className="hidden sm:inline-flex text-xs font-mono px-3 py-1 rounded-full bg-white/10 text-white/75">
                        {t("portal.videosDemo.badge")}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3.5">
                      {videos.map((vid, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-brand-400/35 transition-colors flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-500/20 text-brand-400">
                              {vid.category}
                            </span>
                            <span className="font-mono text-xs text-white/50">
                              {vid.duration}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-brand-400 shrink-0">
                              <PlayIcon className="w-3.5 h-3.5 ml-0.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[10px] font-mono text-white/40">
                                {t("portal.videosDemo.lessonPrefix")}
                                {idx + 1}
                              </div>
                              <div className="text-sm font-semibold text-white leading-snug">
                                {vid.title}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "guide" && (
                  <div key="guide" className="animate-panel-fade grid sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-5">
                      <div className="aspect-[3/4] max-w-[230px] mx-auto rounded-2xl bg-gradient-to-br from-brand-700 via-forest-800 to-forest-950 border border-brand-400/30 p-6 flex flex-col justify-between shadow-2xl">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-brand-400">
                            {t("portal.guideDemo.edition")}
                          </span>
                          <BookOpenIcon className="w-5 h-5 text-brand-400" />
                        </div>
                        <div>
                          <div className="font-display font-extrabold text-2xl tracking-tight leading-none text-white">
                            {t("common.brandName")}
                          </div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-400 mt-1.5">
                            {t("portal.guideDemo.coverSubtitle")}
                          </div>
                          <div className="h-px w-10 bg-brand-400/50 my-4" />
                          <p className="text-xs text-white/70 leading-relaxed">
                            {t("portal.guideDemo.coverText")}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="sm:col-span-7 space-y-4">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-400">
                        {t("portal.guideDemo.eyebrow")}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white leading-snug">
                        {t("portal.guideDemo.title")}
                      </h3>
                      <p className="text-sm text-white/65 leading-relaxed">
                        {t("portal.guideDemo.description")}
                      </p>
                      <ul className="space-y-2.5 pt-1">
                        {guidePoints.map((point) => (
                          <li key={point} className="flex items-center gap-2.5 text-sm text-white/85">
                            <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center shrink-0">
                              <CheckIcon className="w-3 h-3" />
                            </span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === "ai" && (
                  <div key="ai" className="animate-panel-fade space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-brand-500/20 border border-brand-400/35 flex items-center justify-center text-brand-400">
                          <SparklesIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-display font-semibold text-sm text-white">
                            {t("portal.aiDemo.title")}
                          </div>
                          <div className="text-[11px] text-brand-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                            {t("portal.aiDemo.status")}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand-600 text-white px-4 py-3 text-sm leading-relaxed">
                          {t("portal.aiDemo.q1")}
                        </div>
                      </div>
                      <div className="flex justify-start">
                        <div className="max-w-[90%] rounded-2xl rounded-tl-md bg-white/[0.06] border border-white/12 text-white/90 px-4 py-3.5 text-sm leading-relaxed space-y-2">
                          <p className="font-medium text-brand-400 text-xs uppercase tracking-wider">
                            {t("portal.aiDemo.title")}
                          </p>
                          <p>{t("portal.aiDemo.a1")}</p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand-600 text-white px-4 py-3 text-sm leading-relaxed">
                          {t("portal.aiDemo.q2")}
                        </div>
                      </div>
                      <div className="flex justify-start">
                        <div className="max-w-[90%] rounded-2xl rounded-tl-md bg-white/[0.06] border border-white/12 text-white/85 px-4 py-3 text-sm leading-relaxed">
                          {t("portal.aiDemo.a2")}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
