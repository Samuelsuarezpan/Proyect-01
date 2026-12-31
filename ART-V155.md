# Pocket Siege — V1.55 ART, fantasy 16-bit direction
Base: `proyecto-color` at `66bef6b`, V1.54.
Visual target: a colorful 16-bit fantasy adventure, warm ochres, forest greens, deep blue-purple shadows, gold highlights. No copied game sprites, levels or interface assets.

## Changes
- **48 redesigned original enemy sprites**, generated from the approved Pocket Siege bestiary as visual reference, manually checked for exact order and component boundaries. The sheet is packed at up to 72 pixels per enemy, 28 colour entries per sprite, 2x presentation. Original sprite physical dimensions remain bounded by the previous ones.
- 1,920 frames (48 × 40) rebuilt with the original 24 idle cycle / 6 hit / 10 defeat timings, feet anchoring and family animation. New pixel silhouettes come from the color illustrations, not a 4-tone recolour.
- Four new top-down terrain illustrations; custom packed continuous floors and matching sidewalls, with muted background colors for readable gameplay. The procedural painter provides a fallback and sidewall details.
- Mechanisms now have metal edges, light and shade and colored functional insets; castle stone and torch colors improved. Existing boss animation masks use new material ramps; their full authored repaint is a future pass.
- V1.54's fully colored family heroes and title art retained. No changes to game rules, saves, collision shapes or dialogue.

Original design sources retained under `arte/`. The new cropped masters and palettes are in `arte/16bit/`. `tools/pack-color16-art.cjs` converts the generated review sheets into the runtime assets.

## Limits
Mobile browser gameplay and readability still need device inspection. The new generated art introduces small pose/silhouette differences; original boss anims and story images have not been independently repainted.
