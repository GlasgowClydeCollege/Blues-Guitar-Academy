# Stage 18.1 — desktop player refinement
25 December 2026. Based on the complete Stage 18 release.

## Changes and rationale
The desktop lesson player formerly placed extensive navigation, study details, playback controls and instrument settings above the tablature. The learner had to scroll back to the controls. Stage 18.1 reflows the original controls, without recreating the audio engine or study data.
- On desktop player pages (width >900 CSS px, appropriate desktop viewport), use the compact grouped navigation menu. All legacy destinations remain available; other desktop pages retain their original navigation.
- Lesson player: choose the study/tuning, playback mode and guitar voice directly above the tab. The six-string notation is the first prominent workspace. Study notes, written foundation instructions, text-reader and related-riff links are retained. Longer written foundation lessons are deliberately disclosed on arrival; use Tab to jump to practice.
- Original play/pause/restart/step/loop, tempo and seek controls are mounted into the fixed desktop playback strip. It also provides direct Tab, Fretboard, Settings, Loop range and Focus links. The original advanced metronome, count-in, tempo presets, trainer and A–B controls are available through disclosure/shortcuts. No alternate note or audio scheduler was introduced.
- Songbook: song, tuning, fingering, voice and playback mode above measure cards; original playback controls, repeat, speed, seek and current words fixed below. Direct Tab, Settings and Words shortcuts; edition notes, printing, downloading, optional chord cues and range settings preserved. Auto-follow respects the reserved control-strip height.
- The DOM reflow is reversible on viewport changes, at 150–200% Academy accessibility text sizes and before/after printing. Stage 18's phone layout remains intact. Existing data and assets are unchanged. No backend, account, new music, changing price research or new native installation.
- Offline cache version advances to Stage 18.1, with two additional CSS/JS resources; 197 core / 306 total cached resources. Unchanged media from saved Stage 17/18 caches can be carried forward.

## Browser validation
Headless Chromium 143, localhost HTTP at a GitHub Pages-like subpath. Desktop viewport tests:
| Width × height | Lesson full six-string grid clear of fixed strip | Initial song six-string staff clear of fixed strip |
|---|---|---|
| 1024 × 768 | Yes | Yes |
| 1280 × 720 | Yes | Yes |
| 1366 × 768 | Yes | Yes |
| 1920 × 1080 | Yes | Yes |

At 1366 × 768: Stage 18 top navigation header 397 px, tab upper edge 1,380 px from page top. Stage 18.1 header 61 px, tab upper edge 307 px, lower edge 613 px, persistent controls start at 694 px. First song staff bottom 607 px, song dock starts at 680 px. These measurements apply to the default Open G lesson / Stagolee song, standard text size, closed optional panels. Long titles and written foundation lessons may take additional space.
- Verified original controls, no duplicate control IDs, all 173 lessons selectable, play/pause position advancement, tempo, next event, loop, fretboard and settings jump, A–B range access, focus toggle; song play/pause/seek, repeat, tempo, auto-follow, words/settings jump and print DOM restoration.
- Verified resizing desktop↔phone↔desktop and 200% text-size fallback; native emulated phone portrait and landscape quick-player controls.
- Visually inspected desktop screenshots of lesson tab, song measure cards and persistent dock; compared old/new default placement.
- All 27 Node suites passed, including prior Stage 1–18 tests and Stage 18.1 integrity checks. All 82 pages were loaded on the 360px emulated phone with no page errors or page-level horizontal overflow. All 10,283 local HTML references resolved; prior data and assets were byte-identical.
- Real service-worker test: verified 197 core resources, full 306-resource download, then opened both desktop players offline and verified their original controls and tabs. Eight desktop page-layout/interaction checks completed with no failures; a second compact-layout check confirmed all four desktop screen sizes for both players.
- Physical devices, audible sound quality and external listening links were not tested. Desktop layout has been tested with Chromium, not every browser/zoom combination. Very short or high-zoom windows may still require some scrolling; the persistent controls eliminate returning to the top in the standard-size desktop workspace. The native mobile application is not part of this static website package.

