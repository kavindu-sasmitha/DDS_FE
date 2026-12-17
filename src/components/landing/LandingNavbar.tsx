import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CONTACT, NAV_LINKS } from "./data";
import { BrandMark, CloseIcon, MenuIcon, PhoneIcon } from "./Icons";

export default function LandingNavbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? "bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_8px_30px_rgba(6,40,26,0.06)]"
          : "bg-forest-950/35 backdrop-blur-md border-b border-white/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-[76px] flex items-center justify-between gap-6">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-3 shrink-0 group focus:outline-none">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              scrolled || mobileOpen
                ? "bg-forest-900 text-brand-400 shadow-sm"
                : "bg-brand-500/20 border border-brand-400/35 text-brand-400"
            }`}
          >
            <BrandMark className="w-5 h-5" />
          </div>
          <div className="leading-none">
            <div
              className={`font-display text-xl font-extrabold tracking-tight transition-colors ${
                scrolled || mobileOpen ? "text-ink" : "text-white"
              }`}
            >
              DINIRU
            </div>
            <div
              className={`text-[10px] font-semibold tracking-[0.2em] uppercase mt-1 transition-colors ${
                scrolled || mobileOpen ? "text-brand-600" : "text-brand-400"
              }`}
            >
              Driving School
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-brand-500 after:transition-all hover:after:w-full ${
                scrolled
                  ? "text-slate-600 hover:text-ink"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <a
            href={CONTACT.phoneHref}
            className={`hidden xl:inline-flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-lg transition-colors ${
              scrolled
                ? "text-slate-600 hover:text-brand-700"
                : "text-white/80 hover:text-white"
            }`}
          >
            <PhoneIcon className="w-3.5 h-3.5" />
            {CONTACT.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className={`px-4 py-2.5 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
              scrolled
                ? "border-slate-200 text-ink hover:border-brand-600 hover:text-brand-700 bg-white"
                : "border-white/25 text-white hover:bg-white/10"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-700/20 transition-all cursor-pointer active:scale-[0.98]"
          >
            Get Started
          </button>
        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors cursor-pointer ${
            scrolled || mobileOpen
              ? "border-slate-200 text-ink bg-white"
              : "border-white/25 text-white bg-white/10"
          }`}
        >
          {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile / Tablet Dropdown Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-5 pt-3 pb-6 shadow-xl animate-panel-fade">
          <nav className="flex flex-col divide-y divide-slate-100" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-sm font-semibold text-slate-700 hover:text-brand-600 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <a
              href={CONTACT.phoneHref}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-brand-700 bg-emerald-50 rounded-xl border border-emerald-200/70"
            >
              <PhoneIcon className="w-4 h-4" />
              Call {CONTACT.phoneDisplay}
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/login");
                }}
                className="py-2.5 text-sm font-semibold text-ink border border-slate-200 rounded-xl bg-white hover:bg-slate-50 cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/register");
                }}
                className="py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
