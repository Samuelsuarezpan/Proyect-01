# V1.63 — colour polish
Base: proyecto-color V1.62 (3d7bc93). The story, motion-state logic, collision geometry and game rules are unchanged.

- The original approved full-colour character and enemy atlases, portraits, Oliver sheet and 27 hero motion atlases are restored from the existing public `arte/v157` source. All animation alpha masks and dimensions are unchanged. Materials no longer go through a restricted global colour snap on active boss poses.
- Expanded reference master palette; specific HUD, projectile, elemental and prop ramps preserve their semantic colours rather than snapping against the illustration palette.
- The four original detailed floor illustrations are graded at render time, with restrained contrast, clearer earthy/grass materials and distinguishable biome hue. The colour grade applies once to the cached floor, not the sprite or text.
- Ambient light remains but is less aggressive, which preserves the palette identity and reduces washout.
- Existing biomes' castle material colours are preserved and normal pegs are less bright than useful special/charged pieces.
- Updated the palette build recipe to keep original gameplay pixels instead of requantizing the full-colour source.
- Diagnostic previews use actual sprites and board rendering functions, including biome-specific castle and props; they are not browser/device captures. Contrast was checked on all unique graded floor colours, including simulations of protanopia, deuteranopia, and grayscale. Interactive iPhone testing is still pending.
