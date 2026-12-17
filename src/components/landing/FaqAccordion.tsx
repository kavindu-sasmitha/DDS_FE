import React, { useState } from "react";
import { FAQS } from "./data";
import { ChevronDownIcon } from "./Icons";

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className={`rounded-2xl border transition-colors ${
              isOpen
                ? "bg-white border-brand-600/30 shadow-sm"
                : "bg-white/70 border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <span className="font-display font-semibold text-[15px] sm:text-base text-ink leading-snug">
                {item.q}
              </span>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                  isOpen
                    ? "bg-brand-600 text-white rotate-180"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <ChevronDownIcon className="w-4 h-4" />
              </span>
            </button>
            <div className="accordion-content" data-open={isOpen}>
              <div className="accordion-inner">
                <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
