import { suggestOutfits } from "../src/index.js";

const clothes = [
  { id: "white-tee", name: "White tee", category: "top", color: "white", styleTags: ["minimal"], seasons: ["summer"], occasions: ["cafe"], formality: 2, warmth: 1, lastWornDaysAgo: 9 },
  { id: "blue-jeans", name: "Blue jeans", category: "bottom", color: "navy", styleTags: ["minimal"], seasons: ["summer"], occasions: ["cafe"], formality: 2, warmth: 2, lastWornDaysAgo: 8 },
  { id: "white-sneakers", name: "White sneakers", category: "shoes", color: "white", styleTags: ["minimal"], seasons: ["summer"], occasions: ["cafe"], formality: 2, warmth: 1, lastWornDaysAgo: 10 }
];

console.log(suggestOutfits(clothes, { style: "minimal", occasion: "cafe", temperatureC: 27, formality: 2 }));
