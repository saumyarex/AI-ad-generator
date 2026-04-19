import type { AdCopy, AgentResult, Critique } from "@/app/lib/types";

type GenerateRequest = {
  product: string;
  audience: string;
  platform: string;
  tone?: string;
};

const adSchema = {
  type: "object",
  additionalProperties: false,
  required: ["ads"],
  properties: {
    ads: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "headline", "body", "cta"],
        properties: {
          id: { type: "string" },
          headline: { type: "string" },
          body: { type: "string" },
          cta: { type: "string" },
        },
      },
    },
  },
};

const critiqueSchema = {
  type: "object",
  additionalProperties: false,
  required: ["bestAdId", "summary", "items"],
  properties: {
    bestAdId: { type: "string" },
    summary: { type: "string" },
    items: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "adId",
          "hookStrength",
          "clarity",
          "conversionPotential",
          "weaknesses",
          "isBest",
        ],
        properties: {
          adId: { type: "string" },
          hookStrength: { type: "integer", minimum: 1, maximum: 10 },
          clarity: { type: "integer", minimum: 1, maximum: 10 },
          conversionPotential: { type: "integer", minimum: 1, maximum: 10 },
          weaknesses: { type: "string" },
          isBest: { type: "boolean" },
        },
      },
    },
  },
};

const improvedSchema = {
  type: "object",
  additionalProperties: false,
  required: ["improvedAd"],
  properties: {
    improvedAd: {
      type: "object",
      additionalProperties: false,
      required: ["id", "headline", "body", "cta"],
      properties: {
        id: { type: "string" },
        headline: { type: "string" },
        body: { type: "string" },
        cta: { type: "string" },
      },
    },
  },
};

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as GenerateRequest;
    const product = payload.product?.trim();
    const audience = payload.audience?.trim();
    const platform = payload.platform?.trim();
    const tone = payload.tone?.trim() || "Confident";

    if (!product || !audience || !platform) {
      return Response.json(
        { error: "Product, audience, and platform are required." },
        { status: 400 },
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json(createMockResult(product, audience, platform, tone));
    }

    const generatorPrompt = `You are a high-performance ad copywriter.
Write 3 ${platform} ad copies for:
Product: ${product}
Audience: ${audience}
Tone: ${tone}
Focus on strong hooks, emotional triggers, and clear benefits.

Return valid JSON only. Do not use markdown. Keep string values on one line and escape quotation marks. Use ids "ad-1", "ad-2", and "ad-3".`;

    const { ads } = await callGemini<{ ads: AdCopy[] }>(
      generatorPrompt,
      adSchema,
    );

    const criticPrompt = `You are a performance marketer.
Analyze these ads:
${JSON.stringify(ads, null, 2)}

Score each (1-10) on:
* Hook strength
* Clarity
* Conversion potential

Explain weaknesses and select the best ad.
Return valid JSON only. Do not use markdown. Keep string values on one line and escape quotation marks.`;

    const critique = await callGemini<Critique>(
      criticPrompt,
      critiqueSchema,
    );

    const bestAd =
      ads.find((ad) => ad.id === critique.bestAdId) ??
      ads.find((ad) => critique.items.find((item) => item.adId === ad.id)?.isBest) ??
      ads[0];

    const improverPrompt = `Rewrite the best ad to maximize CTR and conversions.
Make it sharper, more emotional, and more specific.

Best ad:
${JSON.stringify(bestAd, null, 2)}

Audience: ${audience}
Platform: ${platform}
Tone: ${tone}
Return valid JSON only. Do not use markdown. Keep string values on one line and escape quotation marks.`;

    const { improvedAd } = await callGemini<{ improvedAd: AdCopy }>(
      improverPrompt,
      improvedSchema,
    );

    return Response.json({
      ads,
      critique: normalizeCritique(critique, ads),
      improvedAd,
      usedMock: false,
    } satisfies AgentResult);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to generate ads.";

    return Response.json({ error: message }, { status: 500 });
  }
}

async function callGemini<T>(prompt: string, schema: object) {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY || "",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseSchema: toGeminiSchema(schema),
        },
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data) || "The Gemini request failed.");
  }

  const text = extractGeminiText(data);
  if (!text) {
    throw new Error("The Gemini response did not include text output.");
  }

  try {
    return parseGeminiJson<T>(text);
  } catch (error) {
    const finishReason = getGeminiFinishReason(data);
    if (finishReason === "MAX_TOKENS") {
      throw new Error(
        "Gemini stopped before finishing the JSON response. Try again or use a model with a larger output limit.",
      );
    }

    throw error;
  }
}

function parseGeminiJson<T>(text: string) {
  const cleanedCandidates = [
    text,
    stripMarkdownFence(text),
    extractJsonObject(text),
  ].filter(Boolean);
  const candidates = [
    ...cleanedCandidates,
    ...cleanedCandidates.map(escapeControlCharactersInJsonStrings),
  ];

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      // Try the next cleaned candidate.
    }
  }

  const preview = text.replace(/\s+/g, " ").slice(0, 180);
  throw new Error(`Gemini returned malformed JSON. Preview: ${preview}`);
}

function stripMarkdownFence(text: string) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractJsonObject(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return "";
  }

  return text.slice(start, end + 1);
}

function escapeControlCharactersInJsonStrings(json: string) {
  let escaped = "";
  let isInsideString = false;
  let isEscaped = false;

  for (const character of json) {
    if (isEscaped) {
      escaped += character;
      isEscaped = false;
      continue;
    }

    if (character === "\\") {
      escaped += character;
      isEscaped = true;
      continue;
    }

    if (character === "\"") {
      escaped += character;
      isInsideString = !isInsideString;
      continue;
    }

    if (isInsideString) {
      if (character === "\n") {
        escaped += "\\n";
        continue;
      }

      if (character === "\r") {
        escaped += "\\r";
        continue;
      }

      if (character === "\t") {
        escaped += "\\t";
        continue;
      }
    }

    escaped += character;
  }

  return escaped;
}

function extractGeminiText(data: unknown) {
  if (!data || typeof data !== "object" || !("candidates" in data)) {
    return "";
  }

  const candidates = data.candidates;
  if (!Array.isArray(candidates)) {
    return "";
  }

  return candidates
    .flatMap((candidate) => {
      if (
        !candidate ||
        typeof candidate !== "object" ||
        !("content" in candidate)
      ) {
        return "";
      }

      const content = candidate.content;
      if (!content || typeof content !== "object" || !("parts" in content)) {
        return "";
      }

      const parts = content.parts;
      if (!Array.isArray(parts)) {
        return "";
      }

      return parts.map((part) =>
        part &&
        typeof part === "object" &&
        "text" in part &&
        typeof part.text === "string"
          ? part.text
          : "",
      );
    })
    .join("");
}

function getGeminiFinishReason(data: unknown) {
  if (!data || typeof data !== "object" || !("candidates" in data)) {
    return "";
  }

  const candidates = data.candidates;
  if (!Array.isArray(candidates)) {
    return "";
  }

  const firstCandidate = candidates[0];
  if (
    !firstCandidate ||
    typeof firstCandidate !== "object" ||
    !("finishReason" in firstCandidate)
  ) {
    return "";
  }

  return typeof firstCandidate.finishReason === "string"
    ? firstCandidate.finishReason
    : "";
}

function getApiErrorMessage(data: unknown) {
  if (!data || typeof data !== "object" || !("error" in data)) {
    return "";
  }

  const error = data.error;
  if (!error || typeof error !== "object" || !("message" in error)) {
    return "";
  }

  return typeof error.message === "string" ? error.message : "";
}

function toGeminiSchema(schema: unknown): unknown {
  if (Array.isArray(schema)) {
    return schema.map(toGeminiSchema);
  }

  if (!schema || typeof schema !== "object") {
    return schema;
  }

  const source = schema as Record<string, unknown>;
  const output: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(source)) {
    if (key === "additionalProperties") {
      continue;
    }

    if (key === "type" && typeof value === "string") {
      output[key] = value.toUpperCase();
      continue;
    }

    if (key === "properties" && value && typeof value === "object") {
      const properties = value as Record<string, unknown>;
      output.properties = Object.fromEntries(
        Object.entries(properties).map(([propertyName, propertySchema]) => [
          propertyName,
          toGeminiSchema(propertySchema),
        ]),
      );
      output.propertyOrdering = Object.keys(properties);
      continue;
    }

    output[key] = toGeminiSchema(value);
  }

  return output;
}

function normalizeCritique(critique: Critique, ads: AdCopy[]): Critique {
  const bestAdId = ads.some((ad) => ad.id === critique.bestAdId)
    ? critique.bestAdId
    : ads[0].id;

  return {
    ...critique,
    bestAdId,
    items: critique.items.map((item) => ({
      ...item,
      isBest: item.adId === bestAdId,
    })),
  };
}

function createMockResult(
  product: string,
  audience: string,
  platform: string,
  tone: string,
): AgentResult {
  const platformLabel = titleCase(platform);
  const ads: AdCopy[] = [
    {
      id: "ad-1",
      headline: `Stop settling for slow ${product}`,
      body: `${audience} deserve a faster way to get the result they want. Built for ${platformLabel}, this message leads with the pain and moves quickly to the payoff.`,
      cta: "Try it today",
    },
    {
      id: "ad-2",
      headline: `Your ${tone.toLowerCase()} edge starts here`,
      body: `Turn ${product} into a daily advantage. Clear benefits, less friction, and a reason for ${audience} to act now.`,
      cta: "See the difference",
    },
    {
      id: "ad-3",
      headline: `Make every click feel worth it`,
      body: `${product} helps ${audience} move from interest to action with a sharper promise and a cleaner next step.`,
      cta: "Get started",
    },
  ];

  return {
    ads,
    critique: {
      bestAdId: "ad-2",
      summary:
        "Ad 2 is the strongest because it combines a direct benefit with a more ownable emotional angle.",
      items: [
        {
          adId: "ad-1",
          hookStrength: 7,
          clarity: 8,
          conversionPotential: 7,
          weaknesses:
            "Strong pain point, but it could make the outcome more specific.",
          isBest: false,
        },
        {
          adId: "ad-2",
          hookStrength: 9,
          clarity: 8,
          conversionPotential: 9,
          weaknesses:
            "The strongest angle, though the CTA can create more urgency.",
          isBest: true,
        },
        {
          adId: "ad-3",
          hookStrength: 7,
          clarity: 7,
          conversionPotential: 8,
          weaknesses:
            "Good conversion framing, but the opening is less concrete.",
          isBest: false,
        },
      ],
    },
    improvedAd: {
      id: "improved-ad",
      headline: `Give ${audience} a reason to choose you now`,
      body: `${product} turns a quick ${platformLabel} scroll into a clear next step with a sharper promise, a stronger emotional pull, and less hesitation before the click.`,
      cta: "Launch the better ad",
    },
    usedMock: true,
  };
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
