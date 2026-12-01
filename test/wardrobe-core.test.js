import test from "node:test";
import assert from "node:assert/strict";
import { groupByStyle, normalizeItem, suggestOutfits, weatherWarmth } from "../src/index.js";

const clothes = [
  { id: "white-tee", name: "White tee", category: "top", color: "white", styleTags: ["minimal"], seasons: ["spring", "summer"], occasions: ["daily", "cafe"], formality: 2, warmth: 1, lastWornDaysAgo: 9 },
  { id: "black-shirt", name: "Black shirt", category: "top", color: "black", styleTags: ["elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner"], formality: 4, warmth: 3, lastWornDaysAgo: 2 },
  { id: "blue-jeans", name: "Blue jeans", category: "bottom", color: "navy", styleTags: ["minimal", "casual"], seasons: ["spring", "autumn"], occasions: ["daily", "cafe"], formality: 2, warmth: 3, lastWornDaysAgo: 8 },
  { id: "black-trousers", name: "Black trousers", category: "bottom", color: "black", styleTags: ["elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner"], formality: 5, warmth: 4, lastWornDaysAgo: 1 },
  { id: "white-sneakers", name: "White sneakers", category: "shoes", color: "white", styleTags: ["minimal", "casual"], seasons: ["spring", "summer"], occasions: ["daily", "cafe"], formality: 2, warmth: 1, lastWornDaysAgo: 10 },
  { id: "black-shoes", name: "Black shoes", category: "shoes", color: "black", styleTags: ["elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner"], formality: 5, warmth: 3, lastWornDaysAgo: 3 }
];

test("normalizeItem cleans tags and clamps numbers", () => {
  const item = normalizeItem({ name: "Tee", category: "TOP", styleTags: [" Minimal "], formality: 99, warmth: 0 });
  assert.equal(item.category, "top");
  assert.deepEqual(item.styleTags, ["minimal"]);
  assert.equal(item.formality, 5);
  assert.equal(item.warmth, 1);
});

test("groupByStyle groups clothes by personal style", () => {
  const groups = groupByStyle(clothes);
  assert.equal(groups.minimal.length, 3);
  assert.equal(groups.elegant.length, 3);
});

test("suggestOutfits prefers the requested style and occasion", () => {
  const [best] = suggestOutfits(clothes, { style: "minimal", occasion: "cafe", temperatureC: 26, formality: 2 });
  assert.deepEqual(best.items, ["white-tee", "blue-jeans", "white-sneakers"]);
  assert.ok(best.reasons.includes("matches your style"));
});

test("weatherWarmth maps temperature to clothing warmth", () => {
  assert.equal(weatherWarmth(4), 5);
  assert.equal(weatherWarmth(28), 1);
});

test("suggestOutfits penalises a recently worn outfit", () => {
  const recent = [clothes[0], clothes[2], clothes[4]];
  const [best] = suggestOutfits(clothes, { style: "minimal", occasion: "cafe", temperatureC: 26, formality: 2, recentOutfits: [recent] }, { limit: 3 });
  assert.notDeepEqual(best.items, ["white-tee", "blue-jeans", "white-sneakers"]);
});
