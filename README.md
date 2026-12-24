# Blues Guitar Academy — Stage 2: Sampled Guitar Audio

This is the full cumulative website, not a patch. It retains Stage 1's artist profiles, lessons, catalogue, tools and visual identity. GitHub Pages setup is unchanged: back up your previous version; extract this archive and upload ALL contents to the configured Pages publishing directory, not an enclosing folder or the ZIP itself. Keep .nojekyll. Allow Pages to deploy, refresh, and if old cache persists try a private window. Do not clear local storage without backing up practice data.

## Stage 2
- Six selectable voices: single-cone biscuit resonator, spider resonator, tricone resonator, 6-string parlour acoustic, 12-string acoustic, electric blues guitar.
- Guitar Sound Lab: compare one isolated D4 and one D4-to-G4 glide for each model.
- Each voice uses isolated Sound-generated attack and decay audio, calibrated for pitch and with pitch-shifted register anchors. These are generated approximations, NOT recordings from real instruments or named artists. 12-string mode approximates paired-course timbre and does not individually simulate all 12 strings.
- Web Audio plays existing Stage 1 tab events (no oscillators, no added compositions, no external music downloads). Slide, bend and legato marks are approximated by sample playback-rate glides; where the previous event on the same string provides a starting fret, a marked slide lacking an explicit start uses it. Otherwise target is played without inventing a starting pitch. Vibrato follows explicit tilde marks. Unmeasured text tab remains approximate; sustain lasts only as long as the usable sample.
- Audio timeline and visual cursor use the same clock in sampled mode. Note selection, volume, adjustable glide duration, tempo, loop, stop/restart, silent mode and optional matching recording work in the lesson player.
- Import a real isolated recording via the lesson player's details panel: select the sounding root accurately, select voice, import a trimmed single note (0.1–20 s; max 25 MB). Audio stays in browser page memory. It replaces that voice for the page session. The same grade of pitch shifting is used; use a clip matching the pitch you select, without pre-existing slides. Reloading restores the included voice.
- Full-lesson local recordings are played directly using browser audio. Cursor alignment is proportional, not note-by-note analysis. Only use recordings you own or have permission to use.
- All samples are bundled in a classic JS data file, so lesson playback doesn't depend on external sample URLs or a backend. Actual audible playback depends on Web Audio support and user interaction. Mobile auto-play is intentionally not used.
- Existing historical/artist listening links are retained; no artist recordings are streamed or bundled. Stage 3+ roadmap features are not implemented in this release.

## Stage 1 retained
22 HTML pages, 26 artist profiles, 21 US public-domain composition catalogue entries, 6 foundation lessons, 16 restored artist lessons.
56 original archived text-tab riffs, 32 excerpts of recovered artist lessons, 16 clearly labelled related cross-profile exercises for four artists lacking unique source tabs.
105 selectable visual practice timelines. Start, pause, restart, tempo, loop and seek work without audio. Text-tab guide pacing is approximate, not a verified rhythm. Older event sequences retain their original timings.
The local-audio player accepts a recording of the matching exercise. Timing is proportional; exact sync needs a matching take. No audio is bundled or synthesized. Artist and historic listening source links are retained. The song catalogue is not full historical tablature.
Seven guitar families, four selectable UK price tiers, selected model listings and current-search links; stock and price are not guaranteed. Other brackets use buying criteria and search links.
New Sam Mitchell reference-based sketch, uniform blue portrait frames and the supplied pinky slide reference with index damping label. Existing illustration backgrounds remain unchanged.
HTML/CSS/JS only; no backend. The data scripts also work from an extracted folder. Microphone use requires HTTPS and permission.
