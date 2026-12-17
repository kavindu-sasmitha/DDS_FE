import React from "react";
import { useNavigate } from "react-router-dom";
import { CONTACT } from "./data";
import { BrandMark, ClockIcon, MapPinIcon, PhoneIcon } from "./Icons";

export default function LandingFooter() {
  const navigate = useNavigate();

  return (
    <footer className="bg-forest-950 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <a href="#top" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-400/35 text-brand-400 flex items-center justify-center">
                <BrandMark className="w-5 h-5" />
              </div>
              <div className="leading-none">
                <div className="font-display text-xl font-extrabold tracking-tight text-white">
                  DINIRU
                </div>
                <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-brand-400 mt-1">
                  Driving School
                </div>
              </div>
            </a>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              RMV-certified practical and theory driving education built for calm, confident, and
              responsible drivers across Sri Lanka.
            </p>
          </div>

          {/* Training */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45 mb-4">
              Training
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <a href="#about" className="hover:text-brand-400 transition-colors">
                  Why Diniru
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-brand-400 transition-colors">
                  Packages
                </a>
              </li>
              <li>
                <a href="#process" className="hover:text-brand-400 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#instructors" className="hover:text-brand-400 transition-colors">
                  Instructors
                </a>
              </li>
            </ul>
          </div>

          {/* Student Portal */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45 mb-4">
              Student Portal
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="hover:text-brand-400 transition-colors cursor-pointer"
                >
                  Student Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="hover:text-brand-400 transition-colors cursor-pointer"
                >
                  Create Account
                </button>
              </li>
              <li>
                <a href="#portal" className="hover:text-brand-400 transition-colors">
                  Mock Exams & Videos
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-brand-400 transition-colors">
                  Common Questions
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45 mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex items-center gap-2.5 hover:text-brand-400 transition-colors font-semibold text-white"
                >
                  <PhoneIcon className="w-4 h-4 text-brand-400 shrink-0" />
                  {CONTACT.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPinIcon className="w-4 h-4 text-brand-400 shrink-0" />
                <span>{CONTACT.region}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ClockIcon className="w-4 h-4 text-brand-400 shrink-0" />
                <span>{CONTACT.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <div>
            © {new Date().getFullYear()} Diniru Driving School. All rights reserved.
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
            RMV Certified Driver Training · Established 2010
          </div>
        </div>
      </div>
    </footer>
  );
}
