# Blues Guitar Academy — Stage 6.1: Artist portrait refresh

**Cumulative Stage 6 release — 24 December 2026**

This is an artwork-only refresh before Stage 7. Use it in place of the previous Stage 6 ZIP. The entire static website, including backing-band recordings, all 40 artist profiles and all lessons, is included.

## Portrait consistency

- Retained the 11 original light-blue pencil-sketch portraits without modification.
- Redrew the other 29 avatars to match the original reference style: black/white graphite and charcoal contours and crosshatching, white paper highlights, pale powder-blue coloured-pencil backgrounds.
- Sam Mitchell's portrait was redrawn directly from the supplied historical reference photograph and an enlarged reference crop; the revised likeness was approved.
- All 40 portraits use the same 744 × 492 landscape image proportions. Existing paths are unchanged; the directory, profile and comparison views use the same updated assets.
- Interpretive, AI-generated illustrations based on the existing reference portraits and Sam Mitchell's supplied photo; they are not independently verified historical likenesses or documentary photos.
- No changes to lesson data, tabs, audio recordings, JavaScript logic or browser progress data. The responsive portrait framing uses a new CSS filename, and the Stage 6 cache revision has been raised.

## Updating an existing GitHub Pages deployment

Back up the repository and export progress. Extract this ZIP and copy its **contents** into the existing GitHub Pages publishing folder, overwriting the previous release. Include all folders and the hidden `.nojekyll`. Commit and wait for deployment. Reload the site; if necessary, refresh again or open the site in a private tab to confirm the cache is updated. Stage 7 and Stage 8 are not included.

See the previous Stage 6 release notes below for instructions on the backing-band studio.

---

# Blues Guitar Academy — Stage 6: Blues backing band

**Cumulative release — 24 December 2026**

## Deploy to GitHub Pages

1. Back up the current repository. On the current site, use **My Progress → Export backup** before replacing files.
2. Extract this ZIP. Upload **the contents**, including all folders and the hidden `.nojekyll`, directly into the configured GitHub Pages publishing root. Do not upload just the ZIP or an enclosing Stage 6 directory.
3. Commit, wait for GitHub Pages to publish, then open `index.html`. The navigation includes **Backing Band**; the direct page is `backing-band.html`.
4. If the browser is still showing the old release, refresh, try a private window or clear the site's cached files. The Stage 6 service worker replaces only earlier caches belonging to this hosting scope. The existing browser progress storage key is unchanged.
5. For local testing, run `python -m http.server 8000` from the extracted folder (Python is only a convenient **development server**, not a production requirement), then open `http://localhost:8000/`. Opening the page with `file://` may block audio fetches, Web Workers and offline caching.

The complete site uses static HTML, CSS, JavaScript and included MP3 assets. No database, application server, API key, external sound library or build step is required.

## Stage 6 studio

| Accompaniment | Requested source meter | Nominal BPM | Requested/estimated tonic |
| --- | --- | ---: | --- |
| Chicago shuffle | 4/4 | 96 | G |
| Slow twelve-eight blues | 12/8, dotted-quarter pulses | 60 | D |
| Acoustic country blues | 4/4 | 84 | G |
| Texas straight blues | 4/4 | 108 | E |
| Minor blues | 4/4 | 80 | D minor |
| Blues waltz | 3/4 | 90 | G |
| One-chord boogie | 4/4 | 100 | A |

- Choose the meter/style, one of **12 chromatic target keys**, and tempo within approximately 65–150% of the source's nominal BPM. Changing meter selects a recording in that meter rather than changing the rhythmic meter of the existing recording.
- Three independently adjustable buses: drums/percussion, bass/low notes, piano/rhythm-guitar/upper harmony. Each supports volume, mute and solo; master volume and mixer reset are included. These are approximate components separated from a single recording, not isolated acoustic multitracks.
- Play, pause, seek, stop, repeat, elapsed time, take counter, guide pulse and harmony reference. One source take repeats; the chart is a teaching guide rather than a transcription of the recording.
- Bass and chord components are pitch-shifted together with octave-nearest transpositions of −6 to +5 semitones. Percussion retains its source pitch. Tempo edits use recording-based time scaling in a Web Worker when available; unmodified audio is played directly.
- Export the presently selected key, tempo and mixer levels as one mono PCM WAV take (not an indefinite loop).
- Six supported chord-reference tunings: Standard E, Open G, Open D, Open D minor, Open E, Open A. In the harmony panel, select a tuning and choose the I, IV or V chord to open the existing calculated chord diagrams at the correct root and quality. The 720 chord combinations and existing diagrams are preserved.
- Style, tuning and key may be deep-linked, e.g. `backing-band.html?style=delta-g&tuning=open-g&key=7` (key is a pitch-class index 0=C through 11=B). The existing chord reference accepts `tuning`, `root` and `quality` query parameters.

### Audio provenance and limitations

The seven backing takes were generated as original instrumental practice audio for this academy (an alternate Chicago shuffle was selected after analysis). Each take was edited into three complementary approximate components using harmonic/percussive and frequency masks. All 21 mono MP3 files are included; there are no external recordings needed to run this studio. The source audio is generated, not captured from a real band. Some drums, bass and chords will leak between components. Large tempo/pitch shifts may alter tone or timing. Key and pulse values are estimates confirmed by signal analysis; exact chord quality, meter subdivision, and note-for-note bar alignment have not been independently auditioned or transcribed. The guide changes at nominal pulse positions only. Do not treat it as a verified arrangement. This is a *recording-based backing-track configurator*, not an arbitrary new chord-sequence composer.

For a review of checks and limitations see [VALIDATION-STAGE6.md](VALIDATION-STAGE6.md).

## Earlier release features retained

40 artist profiles, 320 artist study placements (eight per artist including 141 slide-focused placements), 173 playable tab studies, 34 written lessons, 207 trackable items, 6 sampled guitar voices, 21 song catalogue records, reference pages and artist artwork. Earlier limitations from Stage 5 and prior versions still apply. Stage 7 performance analysis / equipment laboratory and Stage 8 circle of fifths are not part of this update.

---

## Earlier Stage 5 release notes (archived)

# Blues Guitar Academy — Stage 5: Riff and slide library

**Cumulative release — 24 December 2026**

## Deploy to GitHub Pages

Back up the repository and export My Progress before upgrading. Extract the ZIP, then upload all the contents directly to the GitHub Pages publishing folder, not the enclosing directory or the ZIP. Include the hidden .nojekyll file. Commit and allow Pages to deploy. Refresh; if an old cache remains, try a private window. The Stage 5 service worker updates its scoped cache; the Stage 3 browser progress key remains unchanged.

## What's new

- 40 artist profiles now each contain **eight distinct playable tab studies**, for 320 artist study placements. The eight differ within each deck; studies are shared between artist profiles, and 103 different library entries are represented in the decks. Older profile links (including overlaps) are preserved separately. This is not a claim of 320 new or independently recorded riffs.
- **141 explicit bottleneck slide study placements**. Slide-focused profiles have six marked slide studies; mixed slide/fretted profiles have four or five. Primarily fretted electric guitarists have zero or one optional slide transfer, clearly labelled as a general learning comparison, not the artist's own technique on a song. Standard-tuning finger-slide markings do not count as bottleneck.
- **36 new original generated instructional phrase recordings**, including 22 with identified continuous pitch glides. New study tunings: 12 Open G, 8 Open D, 4 Open D minor and 12 Standard. Audio was generated using broad, original Blues practice technique descriptions without naming or imitating a particular musician. Short phrases were trimmed from the resulting recordings and processed into MP3. No protected artist recordings or song transcriptions were added.
- The accompanying tabs use estimated stable pitch targets and detected glides, with suggested playable string/fret positions. They are computer-assisted approximate transcriptions of the generated audio, not verified exact notation. Uncertain/rest parts remain unfilled. No music was composed directly in code, no missing audio notes reconstructed. The execution environment did not support subjective audio audition; signal analysis and MP3 decode/length checks passed.
- **32 new short contiguous extracts** of the preserved original instructional tabs, with existing note order, timing and source lesson identity intact. Original 105 full/short timeline studies preserved. There are now 173 playable timeline entries, 34 written lessons and 207 total progress-trackable items.
- Riff Library page: artist decks or all interactive studies, Open G/Open D/other tunings, explicit slide/fretted/open-rhythm, source and level filters, search, favourites, unpractised filter, pagination, recorded preview controls and direct playable tabs. All included original phrases can be played through the lesson player and saved.
- New included phrase recording mode: moving cursor derives from audio timing; approximate pitch target events, pause, restart, seek, loop, tempo adjustment and progress completion. The existing sampled-guitar, silent and local recording modes remain. All six instrument voices support the existing marked-slide playback.
- Existing user progress, six sampled voices, public-domain composition catalogue entries, artist histories, equipment guide, chord reference, teaching resources and site visual identity remain. The prior Stage 4 recordings/listening links are external recommendations only.
- 32 static pages, HTML/CSS/JS only. No database and no backend. Actual live GitHub and Android browser/audio testing remain unverified; see VALIDATION-STAGE5.md.

## Earlier release notes (historical)

# Blues Guitar Academy — Stage 4: Artist expansion

**Cumulative release — 24 December 2026**

## Deploy to GitHub Pages

Back up the existing repository and export My Progress before upgrading. Extract the ZIP. Upload all contents of the archive directly to the configured GitHub Pages publishing folder (including the hidden .nojekyll file). Do not upload the ZIP itself. Commit, let Pages deploy and refresh. If an old page is cached, open a private window. The Stage 4 service worker supersedes prior scoped caches. Local progress uses the same storage key as Stage 3.

## New content

- 40 illustrated artist profiles (26 preserved + Eric Clapton, Jeff Beck, Stevie Ray Vaughan, Peter Green, Rory Gallagher, Gary Moore, Albert King, Freddie King, Buddy Guy, B.B. King, Taj Mahal, Joe Bonamassa, John Mayer, Kenny Wayne Shepherd).
- 14 new blue-background pencil/charcoal-style generated portrait illustrations. These are interpretive likenesses, not archival photographs or verified exact portraits.
- Researched biographies, historical gear and tuning notes, distinction between fretted and bottleneck approaches, listening references, practice guidance, comparison links and source bibliography.
- Four distinct written technique drills for each addition (56 total), each linked to a relevant, **existing** interactive Academy tab. These are not newly composed artist-specific riffs or transcriptions; no new note sequences are added.
- Two step-by-step written technique lessons per addition (28 new lessons), with objectives, six practical steps, two related playable study links, a two-question knowledge check and browser-local progress tracking.
- Four recommended UK price-bracket criteria per new artist, plus a filtered buying guide deep link. Current prices/stock are not guaranteed. Instrument and tuning claims are qualified.
- Search by name (including SRV and BB King), era, technique, release and suggested practice instrument; sort and reset controls. All 40 artists available in side-by-side comparison, with listening focus and direct links.
- Expanded influence timeline with 81 career milestones and 24 documented relationships (influence, family, mentorship, succession, collaboration, repertoire and touring).
- 56 external listening recommendations for new profiles and source references. No protected or uncleared artist recordings, audio downloads or embeds are supplied.
- Retains the 31 pages, 105 archived interactive timelines, six generated sample voices, public-domain composition catalogue metadata, 18 teaching modules, chord reference, teacher resources and all prior progress. The 28 new written lessons bring selectable written foundation/technique lessons to 34, and total trackable lessons/studies to 139.
- Entirely static HTML/CSS/JS, no backend.

Stage 5 remains the proposed expansion to eight riffs per artist. The original Stage 4 ambition of four new playable original riffs for each addition is not fulfilled by this release: the new profile drills link to preserved tabs instead. Any new musical material should come from properly cleared source material or an authorised original-audio workflow with accurate transcription and verification.

## Prior release documentation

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
- All HTML/CSS/JS; fully static GitHub Pages website. This paragraph describes the former Stage 3 release; see current Stage 4 notes above.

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
