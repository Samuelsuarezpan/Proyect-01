# Pocket Siege — V1.56 art / characters
Based on V1.55 art (art/16bit-graphics-v2); no rules or collision changes.

- Arthur, Eleanor, Thomas and Oliver: original designs repainted, 44-colour palettes, new portrait illustrations.
- Frost, Tar, Breaker, Split, Tree, Lich, Lava and Yeti: original designs repainted. Intro and selected idle poses use the new atlas.
- Special animation poses are material-coloured from the new art; they retain their original masks, animation cells, anchors and timing. This is a staged remaster, **not** a complete reanimation of each frame. Distinct states (e.g. weak spots, stuns, throws, defeat) retain their authored poses.
- The Forgotten's procedural animation retains the single eye and its existing movements, but uses violet shadows, a fiery iris and layered colour.
- The new source atlas is `dist/pocket-character16.webp`, with logical sprite rectangles and palettes in `dist/character16-data.js`. It is one 57 KB lossless WebP (transparent).
- `tools/pack-character16.cjs` packs three original generated art sheets (heroes, top-four bosses, bottom-four bosses) into the game atlas. Source illustrations were kept separately in ChatGPT; the repo contains the packed, editable game artwork.

Verify: `node tools/test-character16.cjs`, `node tools/test-art16.cjs`, `node tools/test-color16.cjs`, `node tools/test-story-dialogue.cjs`. Real-device rendering and transition polish remain to be tested.
