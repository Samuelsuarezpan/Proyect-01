# Pocket Siege — 16-bit colour study
Base: `proyecto-color` at `a2da7d8` (30 December 2026).
An experimental art-only layer: local palettes on the original silhouettes, frame coordinates and pixel grid. No gameplay, progression, audio or save-data changes.

* Colour by material: neutral castle stone, brass, warm wood, ice, fire, arcane violet, vegetation.
* Four room palettes plus coloured night versions; backgrounds intentionally less saturated than sprites.
* Arthur violet, Eleanor green, Thomas red, Oliver ochre; enemy families have their own ramps.
* Gold runes, coloured mechanisms, turquoise experience gems, gold coins, coloured HP.
* Original PS-88 physical console retained (including its reflection and moving controls).
* Original monochrome source atlases retained. The renderer recolours cached crops rather than creating duplicate animation files or applying a full-screen four-tone shader.

This is a first colour-direction pass, not a fully painted 16-bit asset replacement. Existing four-value source art cannot recover material colours that were discarded by the original quantization. Next: selectively repaint faces, cloth, leather, metals and backgrounds with 8–16 colours per character/tile set and review all story shots on device.
