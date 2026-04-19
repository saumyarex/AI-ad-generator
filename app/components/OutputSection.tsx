"use client";

import { AnimatePresence, motion } from "motion/react";
import type { AgentResult } from "@/app/lib/types";
import { AdCard } from "@/app/components/AdCard";

type OutputSectionProps = {
  result: AgentResult | null;
};

export function OutputSection({ result }: OutputSectionProps) {
  return (
    <AnimatePresence>
      {result ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="space-y-8"
        >
          {result.usedMock ? (
            <div className="rounded-lg border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-sm font-medium text-amber-950 backdrop-blur-md">
              Demo mode is active. Add a GEMINI_API_KEY to run the live agent
              chain.
            </div>
          ) : null}

          <section className="border border-neutral-200 bg-white/70 p-5 backdrop-blur-md sm:p-7">
            <SectionHeading
              eyebrow="Agent 01"
              title="Generated Ads"
              description="Three first-pass ad directions from the copywriter agent."
            />
            <div className="mt-4 grid gap-4">
              {result.ads.map((ad, index) => (
                <AdCard
                  key={ad.id}
                  ad={ad}
                  critique={result.critique.items.find(
                    (item) => item.adId === ad.id,
                  )}
                  index={index}
                />
              ))}
            </div>
          </section>

          <section className="border border-neutral-200 bg-white/70 p-5 backdrop-blur-md sm:p-7">
            <SectionHeading
              eyebrow="Agent 02"
              title="Critique"
              description={result.critique.summary}
            />
            <div className="mt-5 space-y-3">
              {result.critique.items.map((item, index) => (
                <motion.div
                  key={item.adId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: index * 0.05 }}
                  className={`rounded-lg border bg-white/86 p-4 backdrop-blur-md ${
                    item.isBest
                      ? "border-neutral-950 ring-4 ring-amber-200/35"
                      : "border-neutral-200"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-neutral-950">
                          {labelForAd(item.adId)}
                        </p>
                        {item.isBest ? (
                          <span className="rounded-lg bg-neutral-950 px-2 py-1 text-xs font-medium text-white">
                            Selected
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm leading-6 text-neutral-600">
                        {item.weaknesses}
                      </p>
                    </div>
                    <div className="grid min-w-64 grid-cols-3 gap-2 text-center">
                      <Score label="Hook" value={item.hookStrength} />
                      <Score label="Clarity" value={item.clarity} />
                      <Score label="Convert" value={item.conversionPotential} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="border border-neutral-200 bg-white/70 p-5 backdrop-blur-md sm:p-7">
            <SectionHeading
              eyebrow="Agent 03"
              title="Improved Version"
              description="A rewritten ad after the critic identifies the strongest direction."
            />
            <motion.article
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="relative mt-5 overflow-hidden rounded-lg border border-neutral-950 bg-neutral-950 p-6 text-white sm:p-8"
            >
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-amber-300/20 blur-3xl" />
              <div className="relative">
                <div className="mb-5 inline-flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/75">
                  <span className="grid h-7 w-7 place-items-center rounded-md bg-amber-400 text-[11px] text-amber-950">
                    AI
                  </span>
                  High-performing rewrite
                </div>
                <h3 className="max-w-2xl text-2xl font-medium leading-tight sm:text-3xl">
                  {result.improvedAd.headline}
                </h3>
                <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
                  {result.improvedAd.body}
                </p>
                <p className="mt-6 inline-flex rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm font-medium">
                  {result.improvedAd.cta}
                </p>
              </div>
            </motion.article>
          </section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="mb-3 inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white/82 px-2.5 py-1.5 text-xs font-medium text-neutral-600">
        <span className="h-2 w-2 rounded-full bg-amber-400" />
        {eyebrow}
      </div>
      <h2 className="text-2xl font-medium leading-tight text-neutral-950 sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
        {description}
      </p>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white/80 px-2 py-2">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-neutral-950">{value}/10</p>
    </div>
  );
}

function labelForAd(adId: string) {
  const match = adId.match(/\d+/);
  return match ? `Variation ${match[0]}` : adId;
}
