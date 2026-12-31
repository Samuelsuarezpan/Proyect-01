# V1.57 board visual readability
Based on the character remaster V1.56, with no simulation, collision, progression or damage changes.

- Four biome floors are toned at load time (one cached atlas), limiting saturation and luminance without replacing their artwork. Wall textures are untouched.
- Ordinary pieces are slate, lit pieces golden, special mechanisms use distinct material ramps and already-authored silhouettes. Disabled pieces have an explicit X. All collision dimensions are unchanged.
- Friendly shots are round with a light/dark rim, and large elemental balls have small symbols. Hostile projectiles are coral diamonds or retain their original boss silhouette with angular danger brackets; telegraphs use striped warning zones.
- Rewards stay cyan (XP gems) or gold (coins); aiming marks are cyan squares; enemy life is a dark-backed horizontal bar with a visible depleted section, amber at low health. HUD hearts are coral, charge and XP are distinct.
- Dark-room visibility is slightly raised, without removing its darkness mechanic.
- Contrast was checked against every unique floor pixel in normal vision, simulated protanopia, deuteranopia, and grayscale. Cream foreground contrast >=4.5:1 and aiming cyan >=3:1 in these tests. This is a targeted contrast check, not an accessibility certification.
- `node tools/test-gameplay-color.cjs [biomes.png] [cvd.png]` renders a fixed dense sample from the real board drawing functions and sprites. These are diagnostic compositions, not screenshots of a running mobile game.
- The interactive browser / iPhone build still needs device testing.
