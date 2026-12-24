# Blues Guitar Academy — Stage 3: expanded teaching resources

This cumulative archive includes all Stage 1 and Stage 2 files and their previous features. To deploy, back up your repository, extract the ZIP and upload **all contents** directly to your GitHub Pages publishing directory (not an enclosing folder or the ZIP). Keep .nojekyll. Wait for deployment and refresh. An older cached release may require opening the site in a private browser window. Do not delete browser storage before exporting your progress.

## New learning resources
- Three learning pathways (Beginner, Intermediate, Advanced), six modules each. Objectives, guided steps, links to preserved practice material, practical evidence task and 3-question knowledge check for each module.
- Complete a module with all 3 answers correct and an honestly recorded practical attempt. Progress, best quiz scores, reflections, distinct lesson attempts, rubric ratings and achievements are stored in browser localStorage. Export JSON from My Progress to back it up; import validates and merges known records. No online database. Clearing site data can erase progress. If browser storage is denied, progress is session-only.
- All 6 foundation lessons and 105 interactive studies have objectives, a two-question self-check and a practice-attempt marker. Reaching the end of the existing visual/audio guide records a practice attempt, not proficiency.
- Six observation rubrics (4 criteria each, 0–3 scale) capture self/teacher evidence, not automatic performance recognition or formal certification.
- Six adaptable printable lesson plans and 18 printable worksheets with selectable teacher answer keys. Use browser print/save PDF.
- Chord reference: all six existing tuning families; 12 chromatic roots, 10 qualities, 720 combinations and 2,199 verified isolated voicing suggestions. Every diagram checks chord pitch classes and muted strings. The shapes are theoretical suggestions, not guaranteed ergonomic fingerings. No original song, backing track or protected recording has been added.
- Equipment comparison: seven guitar families, four slide materials, four existing budget bands and situational family guidance. No guarantee of current price, stock, or fixed instrument sound. Previous buying links remain.
- Artist influence timeline: all 26 artists, 53 career milestones and nine labelled, source-backed relationships; chronological milestones are not necessarily birth years. Existing profiles retain original biographies, links and study content, with a supplemental historical section. Distinguishes documented influence, mentorship, collaboration and repertoire transmission.
- Six sampled audio approximations and original lesson data are unchanged. No new recordings are added. Stage 2 sounds are generated isolated-note approximations; use your own genuine note or lesson recordings if desired. The original song catalogue remains catalogue metadata: no full historical transcriptions were added in this stage.
- All HTML/CSS/JS; fully static GitHub Pages website. Stage 4 artist expansion, Stage 5 eight-riff expansion and Stage 8 circle of fifths have not been implemented.

## Prior release notes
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
