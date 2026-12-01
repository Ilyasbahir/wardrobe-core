const CATEGORIES = new Set(["top", "bottom", "shoes", "outerwear", "accessory", "dress"]);
const REQUIRED_CATEGORIES = ["top", "bottom", "shoes"];

function asArray(value) {
  if (Array.isArray(value)) return value.map(String).map((v) => v.trim().toLowerCase()).filter(Boolean);
  if (value == null) return [];
  return [String(value).trim().toLowerCase()].filter(Boolean);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function normalizeItem(item) {
  if (!item || typeof item !== "object") throw new TypeError("item must be an object");
  const category = String(item.category ?? "").trim().toLowerCase();
  if (!CATEGORIES.has(category)) throw new TypeError(`unsupported category: ${item.category}`);
  return {
    id: String(item.id ?? item.name ?? category),
    name: String(item.name ?? category),
    category,
    color: String(item.color ?? "neutral").trim().toLowerCase(),
    styleTags: asArray(item.styleTags ?? item.styles),
    seasons: asArray(item.seasons ?? item.season),
    occasions: asArray(item.occasions ?? item.occasion),
    formality: clamp(Number(item.formality ?? 3), 1, 5),
    warmth: clamp(Number(item.warmth ?? 3), 1, 5),
    lastWornDaysAgo: item.lastWornDaysAgo == null ? null : Number(item.lastWornDaysAgo)
  };
}

export function groupByStyle(items) {
  const groups = {};
  for (const raw of items) {
    const item = normalizeItem(raw);
    const tags = item.styleTags.length ? item.styleTags : ["untagged"];
    for (const tag of tags) {
      groups[tag] ??= [];
      groups[tag].push(item);
    }
  }
  return groups;
}

function seasonForTemperature(temperatureC) {
  if (temperatureC == null) return null;
  if (temperatureC <= 8) return "winter";
  if (temperatureC <= 16) return "autumn";
  if (temperatureC <= 24) return "spring";
  return "summer";
}

export function weatherWarmth(temperatureC) {
  if (temperatureC == null) return null;
  if (temperatureC <= 8) return 5;
  if (temperatureC <= 16) return 4;
  if (temperatureC <= 24) return 3;
  return 1;
}

function itemScore(item, context) {
  let score = 0;
  const reasons = [];
  if (context.style && item.styleTags.includes(context.style)) {
    score += 30;
    reasons.push("matches your style");
  }
  if (context.occasion && item.occasions.includes(context.occasion)) {
    score += 25;
    reasons.push(`fits ${context.occasion}`);
  }
  const season = seasonForTemperature(context.temperatureC);
  if (season && item.seasons.includes(season)) {
    score += 15;
    reasons.push(`good for ${season}`);
  }
  if (context.temperatureC != null) {
    score += Math.max(0, 12 - Math.abs(item.warmth - weatherWarmth(context.temperatureC)) * 4);
  }
  if (context.formality != null) {
    score += Math.max(0, 10 - Math.abs(item.formality - context.formality) * 3);
  }
  if (item.lastWornDaysAgo != null) {
    score += clamp(item.lastWornDaysAgo, 0, 14);
    if (item.lastWornDaysAgo >= 7) reasons.push("not worn recently");
  }
  return { score, reasons };
}

function colorHarmony(items) {
  const colors = new Set(items.map((item) => item.color));
  const neutrals = new Set(["black", "white", "grey", "gray", "beige", "navy", "brown", "neutral"]);
  const nonNeutral = [...colors].filter((color) => !neutrals.has(color));
  if (nonNeutral.length <= 1) return 10;
  if (nonNeutral.length === 2) return 4;
  return -8;
}

function outfitKey(items) {
  return items.map((item) => item.id).sort().join("|");
}

export function scoreOutfit(items, context = {}) {
  const normalized = items.map(normalizeItem);
  let score = colorHarmony(normalized);
  const reasons = [];
  for (const item of normalized) {
    const result = itemScore(item, context);
    score += result.score;
    reasons.push(...result.reasons);
  }
  const recent = new Set((context.recentOutfits ?? []).map((outfit) => outfitKey(outfit.map(normalizeItem))));
  if (recent.has(outfitKey(normalized))) {
    score -= 120;
    reasons.push("worn recently");
  }
  return { score, reasons: [...new Set(reasons)], items: normalized };
}

export function suggestOutfits(items, context = {}, options = {}) {
  const limit = options.limit ?? 3;
  const normalized = items.map(normalizeItem);
  const byCategory = Object.fromEntries([...CATEGORIES].map((category) => [category, []]));
  for (const item of normalized) byCategory[item.category].push(item);

  const missing = REQUIRED_CATEGORIES.filter((category) => byCategory[category].length === 0);
  if (missing.length && byCategory.dress.length === 0) {
    return [{ score: 0, items: [], reasons: [`missing ${missing.join(", ")}`] }];
  }

  const candidates = [];
  const tops = byCategory.dress.length ? byCategory.dress : byCategory.top;
  const bottoms = byCategory.dress.length ? [null] : byCategory.bottom;
  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoes of byCategory.shoes) {
        const base = [top, bottom, shoes].filter(Boolean);
        candidates.push(scoreOutfit(base, context));
        for (const outerwear of byCategory.outerwear) {
          candidates.push(scoreOutfit([...base, outerwear], context));
        }
      }
    }
  }

  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((candidate) => ({
      score: candidate.score,
      items: candidate.items.map((item) => item.id),
      reasons: candidate.reasons
    }));
}
