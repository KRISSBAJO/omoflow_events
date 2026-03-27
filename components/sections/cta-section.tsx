"use client";

import {
  ArrowRight,
  CalendarRange,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const valuePoints = [
  "Curated sports, concerts, festivals, and comedy experiences",
  "Faster discovery with cleaner search and category navigation",
  "Trusted presentation designed for confident browsing and checkout",
  "Structured UI that scales cleanly across desktop and mobile",
];

const BRAND = {
  primary: "#6D28FF",
  primaryDark: "#5B21D9",
  primarySoft: "#F4EEFF",
  borderSoft: "#E9DFFF",
};

export function CtaSection() {
  return (
    <section className="section-container py-14 md:py-20">
      <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_14px_36px_rgba(15,23,42,0.05)]">
        <div className="grid gap-8 px-6 py-7 md:px-8 md:py-8 xl:grid-cols-[1.08fr_0.92fr] xl:items-center">
          <div className="max-w-2xl">
            <p
              className="text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: BRAND.primary }}
            >
              Ready to explore
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-slate-950 md:text-4xl xl:text-5xl">
              Find better live experiences through a sleeker, more trusted platform.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
              OmoShow Events is built to make discovery feel clearer, browsing
              feel more premium, and the path from interest to action feel more
              intuitive across every screen.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {valuePoints.map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-3 rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-4"
                >
                  <div
                    className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: BRAND.primarySoft }}
                  >
                    <ShieldCheck
                      className="h-4 w-4"
                      style={{ color: BRAND.primary }}
                    />
                  </div>
                  <span className="text-sm leading-6 text-slate-700">
                    {point}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition"
                style={{
                  backgroundColor: BRAND.primary,
                  boxShadow: "0 12px 28px rgba(109,40,255,0.22)",
                }}
              >
                Browse events
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:text-slate-950"
                style={{ borderColor: BRAND.borderSoft }}
              >
                Explore categories
                <Sparkles
                  className="h-4 w-4"
                  style={{ color: BRAND.primary }}
                />
              </button>
            </div>
          </div>

          <div className="rounded-[26px] border border-slate-200 bg-slate-50 p-5 md:p-6">
            <div className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
              <p
                className="text-xs font-semibold uppercase tracking-[0.16em]"
                style={{ color: BRAND.primary }}
              >
                Platform highlights
              </p>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: BRAND.primarySoft, color: BRAND.primary }}
                  >
                    <CalendarRange className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Curated event discovery
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Explore live experiences through stronger category
                      structure and cleaner presentation.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: BRAND.primarySoft, color: BRAND.primary }}
                  >
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      City-aware browsing
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Help people discover more relevant events faster based on
                      location and intent.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: BRAND.primarySoft, color: BRAND.primary }}
                  >
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Premium trust signals
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Cleaner hierarchy, calmer interfaces, and more confident
                      browsing from start to finish.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="mt-4 rounded-[22px] px-5 py-5 text-white"
              style={{
                background:
                  "linear-gradient(135deg, #6D28FF 0%, #5B21D9 55%, #3B1A99 100%)",
              }}
            >
              <p className="text-sm font-medium text-white/86">
                OmoShow Events helps people move from discovery to decision with
                more clarity, stronger trust, and less friction.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}