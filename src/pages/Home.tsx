import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import heroDriving from "../assets/images/hero-driving.jpg";
import aboutLesson from "../assets/images/about-lesson.jpg";
import {
  ADVANTAGE_IDS,
  CONTACT,
  INSTRUCTOR_CONFIGS,
  PACKAGE_CONFIGS,
  STAT_KEYS,
  type PackageConfig,
} from "../components/landing/data";
import {
  ArrowRightIcon,
  AwardIcon,
  CarIcon,
  CheckIcon,
  ClockIcon,
  LaptopIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "../components/landing/Icons";
import LandingNavbar from "../components/landing/LandingNavbar";
import PortalShowcase from "../components/landing/PortalShowcase";
import PackageModal from "../components/landing/PackageModal";
import FaqAccordion from "../components/landing/FaqAccordion";
import LandingFooter from "../components/landing/LandingFooter";

const ADVANTAGE_ICONS: Record<string, React.ReactNode> = {
  "dual-control": <ShieldCheckIcon className="w-5 h-5" />,
  flexible: <ClockIcon className="w-5 h-5" />,
  portal: <LaptopIcon className="w-5 h-5" />,
  "rmv-ready": <AwardIcon className="w-5 h-5" />,
};

const Home = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedPackage, setSelectedPackage] = useState<PackageConfig | null>(null);

  const processSteps = t("process.steps", { returnObjects: true }) as {
    step: string;
    title: string;
    description: string;
  }[];

  return (
    <div id="top" className="min-h-screen bg-white text-ink font-sans overflow-x-clip">
      <LandingNavbar />

      <main>
        {/* ── 1. HERO SECTION ── */}
        <section className="relative min-h-[100svh] lg:min-h-[820px] flex items-center overflow-hidden bg-forest-950 pt-[76px]">
          <img
            src={heroDriving}
            alt="Modern dual-control sedan driving on a sunlit Sri Lankan road"
            className="absolute inset-0 w-full h-full object-cover object-[70%_center] sm:object-center scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/78 to-forest-950/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-transparent to-forest-950/40" />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 py-16 sm:py-24">
            <div className="grid lg:grid-cols-12 gap-12 items-end">
              {/* Left Copy */}
              <div className="lg:col-span-7 animate-fade-up">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-7">
                  <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
                    {t("hero.badge")}
                  </span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-extrabold text-white tracking-[-0.03em] leading-[1.08]">
                  {t("hero.titleStart")}{" "}
                  <span className="text-brand-400">{t("hero.titleHighlight")}</span>{" "}
                  {t("hero.titleEnd")}
                </h1>

                <p className="mt-6 text-base sm:text-lg text-white/80 max-w-xl leading-relaxed">
                  {t("hero.subtitle")}
                </p>

                <div className="mt-9 flex flex-col sm:flex-row gap-3.5">
                  <a
                    href="#packages"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-brand-400 hover:bg-emerald-300 text-forest-950 font-semibold text-sm sm:text-[15px] shadow-lg shadow-black/20 transition-all active:scale-[0.98]"
                  >
                    {t("hero.explorePackages")}
                    <ArrowRightIcon className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white/10 hover:bg-white/16 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-[15px] transition-all cursor-pointer"
                  >
                    {t("hero.studentPortalSignIn")}
                  </button>
                </div>

                {/* Trust Row */}
                <div className="mt-10 pt-7 border-t border-white/15 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs sm:text-sm text-white/75">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheckIcon className="w-4 h-4 text-brand-400" />
                    {t("hero.trustGov")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CarIcon className="w-4 h-4 text-brand-400" />
                    {t("hero.trustFleet")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <LaptopIcon className="w-4 h-4 text-brand-400" />
                    {t("hero.trustExams")}
                  </span>
                </div>
              </div>

              {/* Right Subtle Summary Card */}
              <div className="lg:col-span-5 hidden lg:flex justify-end animate-fade-up">
                <div className="w-full max-w-[340px] rounded-3xl bg-forest-950/65 backdrop-blur-xl border border-white/15 p-6 text-white shadow-2xl">
                  <div className="flex items-center justify-between pb-4 border-b border-white/12">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-400">
                        {t("hero.cardEyebrow")}
                      </div>
                      <div className="font-display text-lg font-bold mt-0.5">
                        {t("hero.cardTitle")}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-brand-400/15 border border-brand-400/30 text-brand-400 flex items-center justify-center">
                      <AwardIcon className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-5 border-b border-white/12">
                    <div>
                      <div className="font-display text-3xl font-bold text-white tabular-nums">
                        99%
                      </div>
                      <div className="text-xs text-white/60 mt-0.5">
                        {t("hero.passRateLabel")}
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-3xl font-bold text-brand-400 tabular-nums">
                        50K+
                      </div>
                      <div className="text-xs text-white/60 mt-0.5">
                        {t("hero.trainedLabel")}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between gap-3">
                    <div className="text-xs text-white/65">
                      <div className="font-semibold text-white">{t("common.region")}</div>
                      <div>{t("common.hours")}</div>
                    </div>
                    <a
                      href={CONTACT.phoneHref}
                      aria-label={t("nav.callLabel", { phone: t("common.phoneDisplay") })}
                      className="w-10 h-10 rounded-xl bg-brand-600 hover:bg-brand-500 text-white flex items-center justify-center transition-colors shrink-0"
                    >
                      <PhoneIcon className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. METRICS STRIP ── */}
        <section className="bg-canvas border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-slate-200/90">
              {STAT_KEYS.map((key) => (
                <div key={key} className="lg:px-8 first:lg:pl-0 last:lg:pr-0">
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-forest-900 tracking-tight tabular-nums">
                    {t(`stats.${key}.value`)}
                  </div>
                  <div className="text-sm font-semibold text-ink mt-1">
                    {t(`stats.${key}.label`)}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {t(`stats.${key}.detail`)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 3. ABOUT & WHY DINIRU ── */}
        <section id="about" className="py-24 sm:py-28 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Photo */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_24px_60px_rgba(6,40,26,0.1)] aspect-[4/3]">
                  <img
                    src={aboutLesson}
                    alt={t("about.imageAlt")}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-forest-950/75 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 text-white">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-400">
                        {t("about.established")}
                      </div>
                      <div className="font-display font-semibold text-base sm:text-lg">
                        {t("about.photoCaption")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Copy */}
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                  <span className="w-5 h-[2px] bg-brand-600 rounded-full" />
                  {t("about.eyebrow")}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-ink mt-4">
                  {t("about.title")}
                </h2>
                <p className="mt-5 text-slate-600 text-[15px] sm:text-base leading-relaxed">
                  {t("about.description")}
                </p>

                <div className="mt-8 grid sm:grid-cols-2 gap-4">
                  {ADVANTAGE_IDS.map((id) => (
                    <div
                      key={id}
                      className="p-5 rounded-2xl bg-canvas border border-slate-200/75 hover:border-brand-600/30 hover:bg-white hover:shadow-md hover:shadow-forest-900/5 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-brand-700 flex items-center justify-center">
                          {ADVANTAGE_ICONS[id]}
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          {t(`about.advantages.${id}.tag`)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-ink">
                        {t(`about.advantages.${id}.title`)}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        {t(`about.advantages.${id}.description`)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. TRAINING PACKAGES ── */}
        <section
          id="packages"
          className="py-24 sm:py-28 bg-canvas border-y border-slate-200/75 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                  <span className="w-5 h-[2px] bg-brand-600 rounded-full" />
                  {t("packages.eyebrow")}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] text-ink mt-4">
                  {t("packages.title")}
                </h2>
              </div>
              <p className="text-slate-600 text-sm sm:text-base max-w-md leading-relaxed">
                {t("packages.descriptionBefore")}{" "}
                <a
                  href={CONTACT.phoneHref}
                  className="font-semibold text-brand-700 hover:underline whitespace-nowrap"
                >
                  {t("common.phoneDisplay")}
                </a>{" "}
                {t("packages.descriptionAfter")}
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 items-stretch">
              {PACKAGE_CONFIGS.map((pkg) => {
                const featured = Boolean(pkg.popular);
                const base = `packages.items.${pkg.id}`;
                const highlights = t(`${base}.highlights`, {
                  returnObjects: true,
                }) as string[];

                return (
                  <div
                    key={pkg.id}
                    className={`flex flex-col rounded-3xl p-7 sm:p-8 transition-all duration-300 ${
                      featured
                        ? "bg-forest-900 text-white border border-forest-800 shadow-[0_24px_60px_rgba(6,40,26,0.22)] lg:-translate-y-2"
                        : "bg-white text-ink border border-slate-200/90 hover:border-brand-600/35 hover:shadow-xl hover:shadow-forest-900/6"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div
                          className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
                            featured ? "text-brand-400" : "text-brand-600"
                          }`}
                        >
                          {t(`${base}.subtitle`)}
                        </div>
                        <h3 className="font-display text-2xl font-bold tracking-tight mt-1.5">
                          {t(`${base}.name`)}
                        </h3>
                      </div>
                      {pkg.hasBadge && (
                        <span
                          className={`shrink-0 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            featured
                              ? "bg-brand-400 text-forest-950"
                              : "bg-emerald-50 text-brand-700 border border-emerald-200/80"
                          }`}
                        >
                          {t(`${base}.badge`)}
                        </span>
                      )}
                    </div>

                    <p
                      className={`mt-4 text-sm leading-relaxed ${
                        featured ? "text-white/75" : "text-slate-600"
                      }`}
                    >
                      {t(`${base}.summary`)}
                    </p>

                    <div
                      className={`my-6 py-4 border-y flex items-center justify-between gap-2 ${
                        featured ? "border-white/12" : "border-slate-100"
                      }`}
                    >
                      <div>
                        <div
                          className={`text-[11px] uppercase tracking-wider font-semibold ${
                            featured ? "text-white/50" : "text-slate-400"
                          }`}
                        >
                          {t("packages.scheduleLabel")}
                        </div>
                        <div className="text-sm font-semibold mt-0.5">
                          {t(`${base}.durationNote`)}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                          featured
                            ? "bg-white/10 text-brand-400"
                            : "bg-emerald-50 text-brand-700"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {t("packages.enrolling")}
                      </span>
                    </div>

                    <ul className="space-y-3 mb-8 flex-1">
                      {highlights.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-sm">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              featured
                                ? "bg-brand-400/20 text-brand-400"
                                : "bg-emerald-50 text-brand-700"
                            }`}
                          >
                            <CheckIcon className="w-3 h-3" />
                          </span>
                          <span className={featured ? "text-white/85" : "text-slate-700"}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                          featured
                            ? "bg-brand-400 hover:bg-emerald-300 text-forest-950"
                            : "bg-forest-900 hover:bg-brand-700 text-white"
                        }`}
                      >
                        {t("packages.enrollIn", { name: t(`${base}.shortName`) })}
                        <ArrowRightIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPackage(pkg)}
                        className={`w-full py-2.5 px-5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          featured
                            ? "text-white/75 hover:text-white hover:bg-white/10"
                            : "text-slate-600 hover:text-brand-700 hover:bg-emerald-50/70"
                        }`}
                      >
                        {t("packages.viewDetails")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 5. INTERACTIVE STUDENT PORTAL SHOWCASE ── */}
        <PortalShowcase />

        {/* ── 6. 4-STEP LICENSING JOURNEY ── */}
        <section id="process" className="py-24 sm:py-28 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                <span className="w-5 h-[2px] bg-brand-600 rounded-full" />
                {t("process.eyebrow")}
                <span className="w-5 h-[2px] bg-brand-600 rounded-full" />
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-ink mt-4">
                {t("process.title")}
              </h2>
            </div>

            <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-px bg-gradient-to-r from-emerald-200 via-brand-500/40 to-emerald-200 pointer-events-none" />

              {processSteps.map((item) => (
                <div
                  key={item.step}
                  className="relative bg-canvas rounded-3xl p-7 border border-slate-200/75 hover:border-brand-600/30 hover:bg-white hover:shadow-lg hover:shadow-forest-900/5 transition-all"
                >
                  <div className="relative z-10 w-12 h-12 rounded-2xl bg-forest-900 text-brand-400 font-mono text-sm font-semibold flex items-center justify-center shadow-sm mb-6">
                    {item.step}
                  </div>
                  <h3 className="font-display font-bold text-lg text-ink">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 7. EXPERT INSTRUCTORS ── */}
        <section
          id="instructors"
          className="py-24 sm:py-28 bg-canvas border-y border-slate-200/75 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                  <span className="w-5 h-[2px] bg-brand-600 rounded-full" />
                  {t("instructors.eyebrow")}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-ink mt-4">
                  {t("instructors.title")}
                </h2>
              </div>
              <p className="text-slate-600 text-sm sm:text-base max-w-md leading-relaxed">
                {t("instructors.description")}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {INSTRUCTOR_CONFIGS.map((person) => {
                const base = `instructors.items.${person.key}`;
                const highlights = t(`${base}.highlights`, {
                  returnObjects: true,
                }) as string[];

                return (
                  <article
                    key={person.licenseCode}
                    className="group bg-white rounded-3xl overflow-hidden border border-slate-200/85 hover:border-brand-600/35 hover:shadow-xl hover:shadow-forest-900/7 transition-all duration-300 flex flex-col"
                  >
                    <div className="relative h-[340px] sm:h-[360px] overflow-hidden bg-slate-200">
                      <img
                        src={person.image}
                        alt={t(`${base}.name`)}
                        className={`w-full h-full object-cover ${person.imagePosition} group-hover:scale-[1.04] transition-transform duration-500`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/15 to-transparent" />
                      <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                        <div>
                          <span className="inline-block px-3 py-1 rounded-full bg-brand-400 text-forest-950 text-[10px] font-bold uppercase tracking-wider">
                            {t(`${base}.role`)}
                          </span>
                          <h3 className="font-display text-2xl font-bold text-white mt-2">
                            {t(`${base}.name`)}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                          <span className="font-mono text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                            {person.licenseCode}
                          </span>
                          <span className="text-xs font-semibold text-brand-700">
                            {t(`${base}.experience`)} · {t(`${base}.specialty`)}
                          </span>
                        </div>
                        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                          {t(`${base}.bio`)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {highlights.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 bg-emerald-50 border border-emerald-200/75 px-3 py-1.5 rounded-full"
                          >
                            <CheckIcon className="w-3 h-3 text-brand-600" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 8. FAQ SECTION ── */}
        <section id="faq" className="py-24 sm:py-28 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                  <span className="w-5 h-[2px] bg-brand-600 rounded-full" />
                  {t("faq.eyebrow")}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-[1.14] text-ink mt-4">
                  {t("faq.title")}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {t("faq.description")}
                </p>

                <div className="mt-8 p-6 rounded-3xl bg-canvas border border-slate-200/80">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                    {t("faq.deskLabel")}
                  </div>
                  <div className="font-display text-2xl font-bold text-ink mt-1">
                    {t("common.phoneDisplay")}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{t("common.hours")}</p>
                  <a
                    href={CONTACT.phoneHref}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-900 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
                  >
                    <PhoneIcon className="w-4 h-4" />
                    {t("common.callNow")}
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <FaqAccordion />
              </div>
            </div>
          </div>
        </section>

        {/* ── 9. FINAL CALL TO ACTION ── */}
        <section id="contact" className="pb-20 sm:pb-24 px-5 sm:px-8 lg:px-10 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="relative rounded-[32px] bg-forest-900 text-white overflow-hidden px-6 sm:px-12 lg:px-16 py-16 sm:py-20 text-center">
              <div className="absolute inset-0 bg-grid-subtle opacity-45 pointer-events-none" />
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[300px] bg-brand-400/18 rounded-full blur-[100px] pointer-events-none" />

              <div className="relative z-10 max-w-2xl mx-auto">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-400">
                  {t("cta.badge")}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] mt-6">
                  {t("cta.title")}
                </h2>
                <p className="mt-5 text-white/75 text-base sm:text-lg leading-relaxed">
                  {t("cta.subtitle")}
                </p>

                <div className="mt-9 flex flex-col sm:flex-row gap-3.5 justify-center">
                  <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-brand-400 hover:bg-emerald-300 text-forest-950 font-semibold text-sm sm:text-[15px] transition-all cursor-pointer active:scale-[0.98]"
                  >
                    {t("cta.createAccount")}
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                  <a
                    href={CONTACT.phoneHref}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white font-semibold text-sm sm:text-[15px] transition-all"
                  >
                    <PhoneIcon className="w-4 h-4" />
                    {t("cta.callButton", { phone: t("common.phoneDisplay") })}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />

      <PackageModal pkg={selectedPackage} onClose={() => setSelectedPackage(null)} />
    </div>
  );
};

export default Home;
