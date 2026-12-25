# Stage 9 validation — 24 December 2026

- 44 HTML pages. Checked 2,169 local page/asset references and static IDs: no missing references, missing checked anchors or duplicate IDs.
- 209 unique service-worker precache paths: all present and individually returned HTTP 200 on a local server under the project subdirectory. Cache version updated to Stage 9. JavaScript and service worker syntax passed.
- 177 non-document, non-test Stage 8 resources compared byte-for-byte (excluding updated service worker): all identical. Earlier artist data, audio assets, portraits, tab catalogue, lesson content, stage 8 harmony and existing playback engines retained. Existing HTML navigation and home callout updated.
- Core exercises: 900 exact pitch positions across all six tunings, 10,080 scale/arpeggio maps, 3,024 fret questions (all tunings, fret windows, keys and six modes), 6,912 listening question cases, 576 12-bar form cases, one-to-one rhythm tap matching, note statistics, backup deduplication and malformed import rejection.
- Simulated UI test: explorer, 24 frets, Open D shortcut, sampled note request; complete 12-note challenge with 12 unique targets and 12 correct answers; name question and octave reveal; listening reference gating and scoring, replay and reveal; straight/shuffle test simulation; four-beat count-in, 16/16 simulated matching taps, form reference and quiz; progress filters and separate two-step reset.
- Mock Web Audio adapter test: retained click WAV header, isolated note/chord scheduling, ascending glide and vibrato data, straight/shuffle timing, cancellation during sample preparation, stop. Actual audio rendering is not covered by the mock.
- Prior regression tests passed: 173 interactive tab catalogue entries rendered in the DOM harness, 320 study placements, transport, slider and A–B loop, trainer, count-in, slide interpolation, riff-library filters and favourites; 180 diatonic sets and 3,831 verified voicings; circle/harmony UI and quiz.

Run the seven tests with Node.js (no dependencies): from the extracted folder, `for f in tests/*.test.cjs; do node "$f" || exit 1; done`.

## Remaining limitations

The local Chromium launcher exists but the actual browser executable is missing. Desktop/mobile visual rendering, audible output, actual device input/audio latency, service-worker activation and real PWA offline behaviour could not be independently verified. The DOM and Web Audio checks above are simulations, not device tests. On deployment, verify the four new pages at desktop and phone widths, try the listening drills with the volume turned down first, practise the tap challenge and open existing tabs. Verify offline only after the first complete cache load. Real musical shuffle can use variable timing; the model uses 2:1 timing. Chord samples use isolated-note stacks rather than recorded strums; pitch-rate movement is only an approximation of physical slide technique. The existing artist recordings/links and public-domain catalogue were retained without new licence or transcription research in this stage.

No new music, songs or timed arrangements authored in Stage 9. The site has not been published to the live GitHub repository.
