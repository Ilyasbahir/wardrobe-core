import { groupByStyle, suggestOutfits } from "../../src/index.js";

const clothes = [
  { id: "white-tee", name: "White tee", category: "top", color: "white", styleTags: ["minimal", "casual"], seasons: ["spring", "summer"], occasions: ["daily", "cafe"], formality: 2, warmth: 1, lastWornDaysAgo: 9 },
  { id: "black-shirt", name: "Black shirt", category: "top", color: "black", styleTags: ["elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner"], formality: 4, warmth: 3, lastWornDaysAgo: 2 },
  { id: "linen-shirt", name: "Linen shirt", category: "top", color: "beige", styleTags: ["minimal", "elegant"], seasons: ["spring", "summer"], occasions: ["cafe", "dinner"], formality: 3, warmth: 1, lastWornDaysAgo: 12 },
  { id: "blue-jeans", name: "Blue jeans", category: "bottom", color: "navy", styleTags: ["minimal", "casual"], seasons: ["spring", "autumn"], occasions: ["daily", "cafe"], formality: 2, warmth: 3, lastWornDaysAgo: 8 },
  { id: "black-trousers", name: "Black trousers", category: "bottom", color: "black", styleTags: ["elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner"], formality: 5, warmth: 4, lastWornDaysAgo: 1 },
  { id: "beige-chinos", name: "Beige chinos", category: "bottom", color: "beige", styleTags: ["minimal", "casual"], seasons: ["spring", "summer"], occasions: ["daily", "cafe", "work"], formality: 3, warmth: 2, lastWornDaysAgo: 15 },
  { id: "white-sneakers", name: "White sneakers", category: "shoes", color: "white", styleTags: ["minimal", "casual"], seasons: ["spring", "summer"], occasions: ["daily", "cafe"], formality: 2, warmth: 1, lastWornDaysAgo: 10 },
  { id: "black-shoes", name: "Black shoes", category: "shoes", color: "black", styleTags: ["elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner"], formality: 5, warmth: 3, lastWornDaysAgo: 3 },
  { id: "navy-jacket", name: "Navy jacket", category: "outerwear", color: "navy", styleTags: ["minimal", "elegant"], seasons: ["autumn", "winter"], occasions: ["work", "dinner", "cafe"], formality: 4, warmth: 4, lastWornDaysAgo: 20 }
];

const byId = new Map(clothes.map((item) => [item.id, item]));
const results = document.querySelector("#results");
const wardrobe = document.querySelector("#wardrobe");

function renderWardrobe() {
  const groups = groupByStyle(clothes);
  wardrobe.innerHTML = Object.entries(groups).map(([style, items]) => `
    <article class="card">
      <strong>${style}</strong>
      <div class="meta">${items.map((item) => item.name).join(", ")}</div>
    </article>
  `).join("");
}

function renderSuggestions() {
  const style = document.querySelector("#style").value;
  const occasion = document.querySelector("#occasion").value;
  const temperatureC = Number(document.querySelector("#temperature").value);
  const formality = Number(document.querySelector("#formality").value);
  document.querySelector("#temperatureValue").textContent = `${temperatureC}°C`;
  document.querySelector("#formalityValue").textContent = String(formality);

  const outfits = suggestOutfits(clothes, { style, occasion, temperatureC, formality }, { limit: 3 });
  results.innerHTML = outfits.map((outfit, index) => `
    <article class="card">
      <strong>Outfit ${index + 1}</strong>
      <div>${outfit.items.map((id) => byId.get(id)?.name ?? id).join(" + ")}</div>
      <div class="meta">Score ${outfit.score}</div>
      <ul class="reasons">${outfit.reasons.map((reason) => `<li>${reason}</li>`).join("")}</ul>
    </article>
  `).join("");
}

document.querySelector("#suggest").addEventListener("click", renderSuggestions);
for (const selector of ["#style", "#occasion", "#temperature", "#formality"]) {
  document.querySelector(selector).addEventListener("input", renderSuggestions);
}

renderWardrobe();
renderSuggestions();
