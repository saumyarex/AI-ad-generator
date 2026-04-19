"use client";

import { motion } from "motion/react";
import type { AdCopy, CritiqueItem } from "@/app/lib/types";

type AdCardProps = {
  ad: AdCopy;
  critique?: CritiqueItem;
  index: number;
};

export function AdCard({ ad, critique, index }: AdCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      whileHover={{ y: -2, scale: 1.005 }}
      className={`rounded-lg border bg-white/86 p-5 backdrop-blur-md transition sm:p-6 ${
        critique?.isBest
          ? "border-neutral-950 ring-4 ring-amber-200/35"
          : "border-neutral-200 hover:border-neutral-950"
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white/82 px-2.5 py-1.5 text-xs font-medium text-neutral-600">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Variation {index + 1}
        </div>
        {critique?.isBest ? (
          <span className="rounded-lg bg-neutral-950 px-2.5 py-1.5 text-xs font-medium text-white">
            Best Ad
          </span>
        ) : null}
      </div>

      <h3 className="text-xl font-medium leading-snug text-neutral-950">
        {ad.headline}
      </h3>
      <p className="mt-3 text-sm leading-6 text-neutral-600">{ad.body}</p>
      <p className="mt-5 inline-flex rounded-lg border border-neutral-200 bg-white/80 px-3 py-2 text-sm font-medium text-neutral-900">
        {ad.cta}
      </p>
    </motion.article>
  );
}
