# Stage 7 validation record

24 December 2026

## Retention and deployment

- 37 pages and 1,615 local HTML asset/page links checked.
- All 183 service-worker paths resolved with HTTP 200 from a local static server. Scoped cache activation and full/ranged MP3 offline responses tested with a simulated Cache API.
- 154 original Stage 6.1 files in assets, data, JS and CSS were compared byte-for-byte. All earlier recordings, lesson data, artist portraits (including the approved Sam Mitchell avatar) and scripts remain identical. HTML navigation and a new versioned stylesheet/register script add Stage 7 without overwriting old data.
- Earlier profile, foundation, interactive player, sample instrument, riff library, learning resources, chord reference, progress backup and demo regression harnesses passed. The backing-band regression also passed actual MP3 decoding, simulated synchronized bus playback, 12-key pitch editing, tempo change, seek, repeat, mixer and WAV export. The tests use simulated DOM and Web Audio, not an audible device.
- 40 artist profiles, 320 study placements (141 marked slide), 173 playable tab studies, 34 written lessons, seven backing styles, six sample voices retained.

## Performance DSP checks

- 35 existing sample-bank audio files were decoded and analysed. 33/35 measured within 25 cents of stored sample pitch references; median absolute deviation was about 0.92 cents. Two harmonic-rich high-register biscuit samples showed large subharmonic discrepancies. The estimator measures periodicity; do not assume sample reference metadata or any high-confidence fundamental estimate is musically infallible.
- A private numerical diagnostic of 5 Hz frequency modulation (±35 cents) returned 5.00 Hz, estimated robust width 66.6 cents. A ten-impulse diagnostic with timing deviations detected all 10 and measured mean absolute timing offset 14.0 ms. These diagnostic arrays were not rendered, exported or included as audio.
- Tested silence, short selections, 90-second limit, cents/note conversion, manual/first-attack alignment, shuffle grid math, and valid recorded PCM WAV header.
- Simulated AudioWorklet processor with existing decoded PCM: input samples preserved, outputs silent, partial buffer flushed correctly.
- UI harness loaded an existing audio sample through simulated Web Audio decoding, configured an assigned activity, calculated selected-region measurements, rendered metrics, saved summary, exported CSV, and verified dashboard filters, local storage, backup merging, achievement calculation and escaped notes.
- Equipment harness: setup presets, six- and twelve-string course formulas, known-string subtotals, slide clearance, A/B processing controls and reset using mocked Web Audio. D'Addario tension formula documentation provides the physical basis. The tone chain is a simplification, not a measured model of real equipment.

## Remaining limitations

This release is tested in static and simulated runtime harnesses. A usable Chromium executable was unavailable in the execution environment, so live visual layouts, hardware microphone permission/capture, actual audio-device output, browser codec support, native Web Workers and Android/Safari/Firefox interoperability were not independently verified. The user must check a short microphone capture, file import, charts, saved summary and A/B playback after deploying to HTTPS. Input device noise, latency, sample characteristics and tuning affect results; onset and pitch feedback are estimates, not a substitute for listening or a teacher. The website has not been deployed to the live GitHub repository. Stage 8 is not included.
