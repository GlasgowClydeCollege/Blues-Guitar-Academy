# Stage 6 — validation record

24 December 2026

## Retention and static deployment

- 33 HTML pages; 1,283 internal HTML links resolved to files.
- 169 service-worker cache paths all returned HTTP 200 from a local static server.
- 124 existing files in the Stage 5 data, assets, JS and CSS directories compared byte-for-byte and remained identical. A new versioned stylesheet and teaching script provide the new UI and chord deep link. HTML navigation has been expanded. The data and progress IDs are unchanged; the ZIP retains the Stage 5 code and sound files.
- 40 profiles, 320 artist study placements (141 marked slide), 173 tab study timelines, 34 written lessons, 207 trackable items and 21 song records remain.
- Re-ran the Stage 5 simulated DOM/player/program tests: profiles, artist filters, riff library/favourites, learning paths, lesson checks, teacher tools, chord diagrams, progress backup/merge, sampled instrument paths, original recording mode, lesson seeking and looping.
- New chord deep link tested with Open D minor, A minor; verified tuning/root/quality selectors.
- Scoped Stage 6 service-worker install, previous-cache removal, offline full MP3 response and HTTP-byte-range response tested with a mocked Cache API using actual files.

## New audio assets

All 21 MP3 components decoded with FFmpeg at 24 kHz mono and matched the source manifest duration. All complementary masks sum to the source signal before shared gain/fade and lossy encoding (peak reconstruction difference < 0.000001). No component was silent; summed pre-encoding audio peak stayed below full scale.

| Take | Requested / measured guide pulse BPM | Requested / estimated tonic | Root window metric |
| --- | --- | --- | --- |
| Chicago shuffle | 96 / 96.8 | G / G | 12/12 |
| Slow twelve-eight | 60 / 60.0 | D / D | 12/12 |
| Country blues | 84 / 84.5 | G / G | 12/12 |
| Texas straight | 108 / 107.1 | E / E | 12/12 |
| Minor blues | 80 / 80.0 | D / D | 12/12 |
| Blues waltz | 90 / 89.6 | G / G | 12/12 |
| One-chord boogie | 100 / 100.0 | A / A | 12/12 |

Pulse estimated from spectral-flux autocorrelation near requested tempo. Estimated tonic uses low-frequency and harmonic pitch-class evidence. Root window metric counts windows in which the requested root appears among the two strongest estimated pitch classes. This is **not** proof of chord quality, subjective musical realism, downbeat alignment, exact form or meter. The initial Chicago shuffle was replaced by a better matching alternate (2/12 vs 12/12). Both were newly generated original practice material.

## Interactive controls

Node-based browser/DOM and Web Audio scheduling simulation, using actual FFmpeg-decoded MP3 PCM and the same recording editor:

- All seven takes loaded, and three equal-length bus sources scheduled at a common start time.
- Tested all 12 target keys using the shuffle; D-to-G with 60-to-80 BPM edit of the slow take; G-to-C-sharp and 90-to-120 BPM waltz edit. Verified exact calculated durations; no generated musical-note sequences used.
- Pitch/tempo sample analysis: exported edited slow take (D→G and 60→80 BPM) was 36.000 s with measured pulse 80.0 BPM and estimated tonic G; 12/12 root-window evidence.
- Tested 4/4, 12/8 and 3/4 filters, six tuning options, track selection, volume, mute, solo, master, mixer reset, pause/resume, seek, repeat, end of take, cancellation and WAV export. Test WAV had correct RIFF/WAVE header, mono 24 kHz PCM, expected data length and decoded successfully.
- Worker production script uses the same DSP function; workers and Web Audio were simulated in tests; asynchronous cancellation tested in the simulated worker.

## Remaining verification

A real Chromium browser could not launch in the execution environment (binary unavailable); there was no live visual browser, real device audio output or actual Android/Safari/Firefox playback test. Direct listening review was unavailable. The site has responsive CSS but visual rendering is unverified. Validate on the intended GitHub Pages URL and target phone/desktop after deployment. No GitHub repository has been changed by this release. Generated recordings are not actual band performances; separated buses are approximate and audible bleed/artefacts may occur. The teaching chart is not a verified transcription. Stage 7 and Stage 8 remain separate.
