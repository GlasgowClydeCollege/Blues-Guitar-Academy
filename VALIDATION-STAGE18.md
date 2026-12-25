# Stage 18 validation — mobile optimisation & PWA
25 December 2026. Cumulative static GitHub Pages release.

## Scope and preservation
- Still 82 HTML pages; all 126 existing files under `data/` and `assets/` are byte-for-byte unchanged. Four new PNG install icons were added. Existing artist sketches, lessons, public-domain editions, generated guitar sample bank, audio recordings, theory tools and local-storage keys were preserved.
- Each page includes a grouped, initially closed mobile menu, preserving all its desktop navigation destinations; desktop navigation and its Stage 12 compact preference are retained. The mobile menu does not persist or modify that preference.
- Homepage learning shortcuts precede consolidated, expandable release notices. Original notices remain accessible.
- Quick control dock calls the original player controls rather than another audio engine. Lesson focus mode in portrait/landscape keeps the tab and dock available; at 150–200% text sizes the dock is disabled to avoid blocking the original controls.
- Fret spacing zoom for the lesson, basic fretboard and mastery lab. Native swipe scrolling is contained within tablature/fretboards. Guitar comparison cards are generated from the same desktop comparison table, avoiding duplicate product data.
- Install manifest is relative to the Pages publication root. Browser-controlled install prompts, Android/iOS manual instructions and 192/512/maskable/Apple icons. No native APK is included.
- Offline caching is intentionally two-phase: 195 core files (~10.1 MB uncompressed) install automatically; 304 total (~30.4 MB uncompressed) can be downloaded explicitly. Existing Stage 17 cached media (unchanged here) are migrated if available; older caches aren't used as media upgrade sources. Images/audio are cached on use and retained per release; external resources still require connectivity. Local learning records are not cleared. Browsers may evict cache files, and offline packs may need downloading again after storage pressure.
- No changes to original instructional music, tab data, public-domain metadata or artist identities; no new recordings. Existing audio source and transcription limitations remain as documented in earlier stages.

## Automated tests (final release)
- 26 Node test suites: all passed. The Stage 12 mock offline-count expectation was updated for the new 304-resource manifest; new Stage 18 navigation/manifest/icon/cache checks added.
- 10,279 local HTML href/src references resolved (including repeated navigation links). Existing data/asset byte comparisons passed.
- Browser: headless Chromium 143, simulated touch/mobile viewport, HTTP localhost at a GitHub Pages-like `/Blues-Guitar-Academy/` subpath; all 82 pages loaded at 360 × 800. Twelve key pages repeated at 320 × 568, 390 × 844, 430 × 932 and 844 × 390; 130 page loads in total. No page-level horizontal overflow or page script/HTTP errors detected.
- Closed header at 360 × 800: 115 px (Stage 17: 867 px; Stage 18 at 320×568: 165 px). Tested menu expansion, accordion links, close, settings access, legacy desktop menu, 200% text-size fallback.
- Lesson player: 173 available entries, play/pause, moving position, tempo change, repeat, focus exit, tab jump and fretboard zoom passed; landscape jump verified the entire six-string grid is above the dock. Songbook: tempo/loop, playback advancement, pause and tab jump passed.
- Guitar guide: tricone filter returned five models; two model selections populated compare link; two responsive comparison cards displayed on phones and table retained on desktop. Basic and mastery fretboard zoom passed.
- Inspected actual browser screenshots of homepage, grouped menu, lesson tablature, historical songbook tablature, buying cards and landscape focus mode.
- Offline: exercised real service worker on localhost, verified 195 automatically cached resources and all 304 after explicit media download; loaded lesson and artist pages with network disabled, verified 173 study choices and artist cards. Existing site register scripts retained. Chromium's manifest installability diagnostic reported no installability errors. Localhost testing is not equivalent to physical handset storage/installation.
- Limitations: no physical Android/iPhone, Safari, assistive-technology user or audible guitar output evaluation. Install UI availability varies with browser/OS. Site has not been published to GitHub by this export; test again on the published HTTPS origin. No independent audit of historical music/audio accuracy or retailer prices beyond earlier stages.
