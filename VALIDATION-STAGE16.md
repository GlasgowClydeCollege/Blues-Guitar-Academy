# Stage 16 — historical blues and roots songbook validation
24 December 2026

## Scope
A cumulative static release extending Stage 15. 74 HTML pages, preserving all 115 prior asset/data files, prior 173 interactive tab studies and the previous artist, classroom, performance-centre, recording and accessibility tools. The original 21-composition research catalogue is retained. Nine additional playable historical melody editions provide six-line, single-note guitar tabs for Open G and Open D, two fingering options per tuning, and the words printed with each source. This means **30 song catalogue entries in total, nine playable editions**, rather than full playable arrangements for the original 21.

### Historical editions used
| Playable title | Historical source |
| --- | --- |
| Stagolee | *Negro Workaday Songs*, University of North Carolina Press, 1926, ch. XIV, p. 245 |
| Railroad Bill | same, p. 246 |
| She Asked Me in de Parlor | same, p. 247 |
| John Henry | same, p. 248 |
| Goin’ Down That Lonesome Road | same, p. 248 |
| I Don’t Want No Trouble Wid de Walker | same, p. 249 |
| Reason I Stay on de Job So Long | same, p. 250 |
| Tol’ My Cap’n That My Feet Was Col’ | same, p. 250 |
| Baby Seals Blues | Seals & Fisher, St. Louis, 1912, pp. 2–5; vocal words and melody by Franklin “Baby” F. Seals |

The 1926 work-song/ballad scores are traditional roots material, not artist-specific Delta guitar transcriptions. Local source score images are provided for eight melody versions; the Baby Seals Blues original scan is linked. The latter is a manually read vocal-line reduction covering both verse texts and the chorus; the piano-only introduction, vamp, accompaniment and spoken/ad-lib calls are not included in the tab, and chorus repeat is available through section loop. The two verses reuse the same printed staff. The old printed vocal parts are transposed mechanically; no new melody, accompaniment or riffs are composed. Sections, lyrics and printed notes should be referred back to the named source. In traditional oral songs the tab and words cover the complete **notated strophe** of the chosen edition, not all variants or all verses sung by later artists. The manual note/rhythm and lyric reading is not independently musicologically proofread; spelling and syllable grouping may vary from scans, and measure-level lyric cue grouping is not syllable-accurate.

Source links:
- Odum & Johnson, [historical 1926 edition transcribed by Project Gutenberg](https://www.gutenberg.org/files/69378/old/69378-h/69378-h.htm), chapter XIV.
- [Baby Seals Blues, 1912 sheet scan](https://www.sheetmusicsinger.com/wp-content/uploads/2024/07/Baby-Seals-Blues-1912.pdf), identified by title, writer, publisher and copyright date on the scan; the separate piano arrangement by Artie Matthews is not reproduced.
- [Baby Seals bibliographic credit](https://www.sheetmusicsinger.com/baby-seals-blues/).
- Further reference editions located, not transcribed: [Santa Claus Blues (1924)](https://commons.wikimedia.org/wiki/File:Santa_Claus_Blues_(1924,_Straight_and_Kahn)_Sheet_Music.pdf), [Yes Sir! That's My Baby (1925)](https://commons.wikimedia.org/wiki/File:Yes_Sir!_That%27s_My_Baby.pdf).
- Institution-hosted listening comparisons (not copied or embedded): [Gabriel Brown, 1935](https://www.loc.gov/item/ihas.200196392/), [Harold B. Hazelhurst, 1939](https://www.loc.gov/item/flwpa000035), [Vera Hall / Folklife Today](https://blogs.loc.gov/folklife/2020/04/podcast-episode-17/).

Rights basis: U.S. published editions from 1912/1926 have passed the U.S. publication term. The selected 1926 words and melody are traditional/anonymous field-material, not the authors' surrounding prose or any added harmony. UK assessment is based on the anonymous traditional material and the shorter country-of-origin term where its statutory conditions apply, and, for Seals’s melody and words, his death in 1915. See [UK Copyright, Designs and Patents Act 1988 s.12](https://www.legislation.gov.uk/ukpga/1988/48/section/12), [U.S. Copyright Office duration FAQ](https://www.copyright.gov/help/faq/faq-duration.html). This is a documented educational screening rather than a legal clearance for all jurisdictions or subsequent adaptations. No new commercial or archival recording was downloaded. Existing Academy isolated-note samples (labelled AI-generated) are used to render the historical score. The archive contains only the eight traditional source images, not the full separate Baby Seals piano arrangement.

### Interaction
Sample playback with all six existing voices, silent practice, 25–150% speed, visual seek, pause/resume, return to selected start, start/end measure selection, optional looping, printed tied-note handling, limited selected source slurs optionally rendered as same-string sampled slide articulations, synchronized per-measure lyric cues. One melody staff, no automatic timed chord progression; chord cues from a student's own/authorised arrangement may be manually saved per song and tuning in local storage and printed or downloaded. Chord cues are not played; general untimed chord charts remain available. Annotations are separate browser-local records, and are not included in Stage 15 backup (save the text tab to retain them). Songbook titles become nine selectable resources in the existing repertoire planner; the 21 old references and old progress IDs remain intact. Repertoire links are preselected when coming from the songbook player. No backend or account required.

### Tests
- 24 automated Node suites passed (22 inherited and two added). Final core and UI regressions rerun after the selected slur and cue placement additions.
- New core tests verify nine historical data records, four variants each = 36 playable tuning/fingering maps, pitch reconstruction, transposition preserves intervals and rests/durations, ties consolidate into sustained sampled attacks, seek event selection, clipping to section bounds, text output, source image presence, bad tie rejection, and repertoire context expansion to 237 existing references.
- New UI test uses simulated DOM, time, audio sampler and localStorage to check library filtering, selected song, Open G/D and fingering changes, editable local chord cues, print/text export, BPM control, sound scheduling, pause, silent section loop/completion and Baby Seals form selector.
- 74 HTML pages, 4,995 local static page references resolved, no duplicate static IDs or unlabeled static form controls at the initial full audit (one extra labelled checkbox subsequently added). 285 unique cache resources all returned HTTP 200 under a local GitHub Pages-style path. Prior Stage 15 archive comparison before documentation: 330 files, 317 byte-identical and 13 changed. No prior files removed.
- Real-browser visual, touch, screen-reader, actual audio quality and production HTTPS/offline installation have not been validated. The installed Chromium launcher does not have a working executable. Browser and real guitar acceptance testing recommended. Live GitHub repository not changed.
