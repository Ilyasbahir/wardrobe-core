# wardrobe-core

A small open-source core for virtual wardrobes.

`wardrobe-core` helps apps organise clothes a person already owns, group them by personal style, and suggest daily outfits for an occasion, temperature and formality level.

## Why

Many wardrobe apps start with photos and screens. This package starts with the reusable logic underneath:

- a simple clothing item model
- style grouping
- outfit scoring
- daily outfit suggestions with reasons

Apps can use this core with their own interface, storage, photos and AI features.

## Install

```bash
npm install wardrobe-core
```

## Usage

```js
import { suggestOutfits } from "wardrobe-core";

const clothes = [
  { id: "white-tee", name: "White tee", category: "top", color: "white", styleTags: ["minimal"], seasons: ["summer"], occasions: ["cafe"], formality: 2, warmth: 1 },
  { id: "blue-jeans", name: "Blue jeans", category: "bottom", color: "navy", styleTags: ["minimal"], seasons: ["summer"], occasions: ["cafe"], formality: 2, warmth: 2 },
  { id: "white-sneakers", name: "White sneakers", category: "shoes", color: "white", styleTags: ["minimal"], seasons: ["summer"], occasions: ["cafe"], formality: 2, warmth: 1 }
];

const outfits = suggestOutfits(clothes, {
  style: "minimal",
  occasion: "cafe",
  temperatureC: 27,
  formality: 2
});

console.log(outfits[0]);
```

## Item model

Each item can include:

- `id`: stable item id
- `name`: display name
- `category`: `top`, `bottom`, `shoes`, `outerwear`, `accessory` or `dress`
- `color`: main colour name
- `styleTags`: personal styles such as `minimal`, `elegant` or `street`
- `seasons`: `spring`, `summer`, `autumn`, `winter`
- `occasions`: places or moments such as `work`, `cafe`, `dinner`, `daily`
- `formality`: 1 to 5
- `warmth`: 1 to 5
- `lastWornDaysAgo`: optional freshness signal

## Demo app

Open `examples/demo-app/index.html` through a local static server:

```bash
npx serve .
```

Then open the demo app page from the served folder.

## Roadmap

- richer colour harmony rules
- weather adapters
- import helpers for photos and tags

## License

MIT
