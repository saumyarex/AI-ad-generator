"use client";

import { motion } from "motion/react";

type InputSectionProps = {
  product: string;
  audience: string;
  platform: string;
  tone: string;
  loading: boolean;
  hasOutput: boolean;
  onProductChange: (value: string) => void;
  onAudienceChange: (value: string) => void;
  onPlatformChange: (value: string) => void;
  onToneChange: (value: string) => void;
  onSubmit: () => void;
};

const tones = ["Confident", "Playful", "Aggressive", "Premium"];
const platforms = ["Facebook", "Instagram", "Google", "LinkedIn"];

export function InputSection({
  product,
  audience,
  platform,
  tone,
  loading,
  hasOutput,
  onProductChange,
  onAudienceChange,
  onPlatformChange,
  onToneChange,
  onSubmit,
}: InputSectionProps) {
  return (
    <motion.section
      id="generator"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="scroll-mt-8 border border-neutral-200 bg-white/86 p-5 backdrop-blur-md sm:p-7 md:p-9"
    >
      <div className="mb-8 flex flex-col gap-5 border-b border-neutral-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-4 inline-flex items-center gap-3 rounded-lg border border-neutral-200 bg-white/80 px-3 py-2 text-sm font-medium text-neutral-700">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-amber-400 text-[11px] text-amber-950">
              AI
            </span>
            Agent workspace
          </div>
          <h2 className="max-w-2xl text-3xl font-medium leading-tight text-neutral-950 sm:text-4xl md:text-5xl">
            Build a campaign-ready ad in three passes.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-neutral-600 sm:text-right">
          Describe the offer once. The agents draft, critique, and sharpen the
          final version before it reaches your audience.
        </p>
      </div>

      <div className="space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-neutral-800">
            Product description
          </span>
          <textarea
            value={product}
            onChange={(event) => onProductChange(event.target.value)}
            rows={5}
            placeholder="A lightweight project management app for small creative teams..."
            className="mt-2 w-full resize-none rounded-lg border border-neutral-200 bg-white/82 px-4 py-4 text-sm leading-6 text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-4 focus:ring-amber-200/45"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-neutral-800">
              Target audience
            </span>
            <input
              value={audience}
              onChange={(event) => onAudienceChange(event.target.value)}
              placeholder="Solo founders"
              className="mt-2 h-12 w-full rounded-lg border border-neutral-200 bg-white/82 px-4 text-sm text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-4 focus:ring-amber-200/45"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-neutral-800">
              Ad platform
            </span>
            <select
              value={platform}
              onChange={(event) => onPlatformChange(event.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-neutral-200 bg-white/82 px-4 text-sm text-neutral-950 outline-none transition focus:border-neutral-950 focus:ring-4 focus:ring-amber-200/45"
            >
              {platforms.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-neutral-800">Tone</span>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {tones.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onToneChange(item)}
                className={`h-11 rounded-lg border px-3 text-sm font-medium transition ${
                  tone === item
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white/82 text-neutral-700 hover:border-neutral-950"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </label>

        <div className="flex flex-col gap-3 pt-3 sm:flex-row">
          <motion.button
            type="button"
            whileHover={{ scale: loading ? 1 : 1.01 }}
            whileTap={{ scale: loading ? 1 : 0.99 }}
            onClick={onSubmit}
            disabled={loading}
            className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-neutral-950 px-3 pr-6 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 sm:w-fit"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Thinking...
              </span>
            ) : hasOutput ? (
              <>
                <span className="grid h-8 w-8 place-items-center rounded-md bg-amber-400 text-[11px] text-amber-950">
                  AI
                </span>
                Regenerate
              </>
            ) : (
              <>
                <span className="grid h-8 w-8 place-items-center rounded-md bg-amber-400 text-[11px] text-amber-950">
                  AI
                </span>
                Generate Ads
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
