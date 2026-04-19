"use client";

import { useState } from "react";
import type { AgentResult } from "@/app/lib/types";
import { InputSection } from "@/app/components/InputSection";
import { OutputSection } from "@/app/components/OutputSection";
import Hero from "./components/Hero";

export default function Home() {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState("Facebook");
  const [tone, setTone] = useState("Confident");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [error, setError] = useState("");

  async function generateAds() {
    setError("");

    if (!product.trim() || !audience.trim() || !platform.trim()) {
      setError("Add a product, audience, and platform before generating.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, audience, platform, tone }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Something went wrong.");
      }

      setResult(data as AgentResult);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to generate ads.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f7f3] text-neutral-950">
      <Hero />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-16 sm:px-8 sm:py-20">
        <InputSection
          product={product}
          audience={audience}
          platform={platform}
          tone={tone}
          loading={loading}
          hasOutput={Boolean(result)}
          onProductChange={setProduct}
          onAudienceChange={setAudience}
          onPlatformChange={setPlatform}
          onToneChange={setTone}
          onSubmit={generateAds}
        />

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <OutputSection result={result} />
      </div>
    </main>
  );
}
