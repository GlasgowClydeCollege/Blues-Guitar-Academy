# Stage 20: Priority original-score research and transcription

## Source research — seven priority works

The U.S. Library of Congress Copyright Office original annual *Catalog of Copyright Entries*, musical compositions, 1924 (vol. 19 part 3), 1925 (vol. 20 part 3), 1927 (vol. 22 part 3), 1928 (vol. 23 part 3) were inspected using digitized OCR of the original catalogues, and the entry numbers and dates matched. Preaching the Blues and Empty Bed Blues were additionally visually checked against their original printed catalogue pages. Jealous Hearted Blues, Army Camp Harmony Blues, and Telephone Blues were cross-checked against renewal catalogues. The Back Water Blues deposit photo independently confirms its number and date. Links target the original annual catalogue printed page; external page viewer behavior and availability may vary.

| Priority work | Copyright registration | Date | Catalogue entry | Page | Status |
|---|---|---|---|---|---|
| Jealous Hearted Blues (Lovie Austin) | E 603139 | 20 Nov 1924 | 24651 | 1220 | Registration, score not acquired |
| Back Water Blues (Bessie Smith) | E 659157 | 16 Mar 1927 | 4477 | 238 | Deposit exists at LOC; visible lyric leaf transcribed, complete music not acquired |
| Preaching the Blues (Bessie Smith) | E 659158 | 16 Mar 1927 | 6147 | 311 | Registration, score not acquired |
| Empty Bed Blues (J. C. Johnson) | E 688847, E 688848 | 18 Apr 1928 | 8218, 8219 | 432 | Registration of parts 1 and 2; scores not acquired |
| Telephone Blues (Bessie Smith) | E 627436 | 8 Dec 1925 | 25592 | 1245 | Registration, score not acquired |
| Foolish Man Blues (Bessie Smith) | E 679281 | 9 Dec 1927 | 24703 | 1307 | Registration, score not acquired |
| Army Camp Harmony Blues (Ma Rainey, Hooks Tilford) | E 619877 | 22 Jul 1925 | 13197 | 664 | Registration, score not acquired |

Primary links:
- 1924: https://archive.org/details/catalogofcopyri193libr/page/1220/mode/1up
- 1925: https://archive.org/details/catalogofcopyrig203libr/page/664/mode/1up and https://archive.org/details/catalogofcopyrig203libr/page/1245/mode/1up
- 1927: https://archive.org/details/catalogofcopyrig223libr/page/238/mode/1up, https://archive.org/details/catalogofcopyrig223libr/page/311/mode/1up and https://archive.org/details/catalogofcopyrig223libr/page/1307/mode/1up
- 1928: https://archive.org/details/catalogofcopyrig23123libr/page/432/mode/1up
- Back Water surviving original deposit: https://blogs.loc.gov/music/2024/08/jim-belushi-visits-the-library-of-congress/ ; the image clearly shows 7 stanzas on original typed leaf 2, dated Mar 16 1927 and E 659157, partially obscuring the music. Text is copied from that historical leaf only, preserving line breaks, wording and historical usage; typographic apostrophes and dash display normalized. No claim to represent a later record performance. No photo redistributed or musical notes inferred from obscured pages.
- Score request process: https://ask.loc.gov/performing-arts/faq/322932 ; Music Division reviews orders and confirms details before duplication. The prepared request in score-request-stage20.txt was not sent. Neither the survival nor availability of the other six deposits has been confirmed. Modern commercially available transcriptions were not used.

## New full playable edition

Yes Sir, That's My Baby, Irving Berlin Inc. (1925), printed pp. 2–5, verified by comparing two scans of the same original engraved vocal music, including [York University Libraries original edition on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Yes_Sir!_That%27s_My_Baby.pdf). Original authors Walter Donaldson and Gus Kahn; both died over 70 years ago. 96 measured bars, four sections (16 + 32 + 16 + 32), 384 quarter-note beats; cut time source. Both printed verse and chorus lyric variants are retained, arranged as verse 1/chorus 1, verse 2/chorus 2. The alternate first/second endings are included with corresponding choruses. Piano-only introduction, repeated vamp, piano accompaniment, separately credited ukulele arrangement, later recordings, and fermata stretching excluded. Manual vocal melody reduction; not independently professionally transcribed or impressionistically reconstructed. Parenthetical performance directions retained as text, not extra sung words.

## Technical validation

- All 29 Node test suites passed; 82 static pages retained. 30 distinct catalogue IDs, 12 playable, 1 original words-only, 6 registration-only, 4 other source research, 7 instrumental/stomp research.
- 12 editions × 2 tunings × 2 fingerings = 48 variants checked for note/rest durations, pitch/fret mapping, ties, seek and clip ranges. Yes Sir has all 96 measures, 4 contiguous sections, player link and both tunings.
- Chromium local GitHub Pages-style path browser checks at 1366×768 and 360×800: archive displayed all 30, 12 playable, seven priority records, source-only lyrics view with 7 stanzas; Correct Yes Sir deep link selected, 96 bars, four words sections, Open D switch, sample playback advancing cursor and seek to measure 96; no local request errors, JS errors or horizontal overflow. Not tested on physical phone; no subjective audio listening test.
- Added request text to offline pack: 198 core / 307 full assets. Cache version updated. Existing prior releases and responsive controls retained.
- No backend, changed GitHub repository or external request sent. This is a cumulative website export ready for the user's own Pages deployment.

