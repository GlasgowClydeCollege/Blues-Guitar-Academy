# The Complete Blues Guitar Academy
Static HTML, CSS, vanilla JavaScript, JSON and SVG website for GitHub Pages. No backend or database.

## Publish
1. Create a GitHub repository and upload the contents of this folder.
2. Open Settings → Pages.
3. Select Deploy from a branch, `main`, and `/ (root)`.
4. Save and visit the published URL.

## Content
Edit `data/artists.json`, `data/guitars.json`, `data/tunings.json`, `data/lessons.json` and `data/timeline.json`.

## Audio and copyright
No guitar recordings are bundled. Add only recordings you own or are licensed to use in `assets/audio`. Do not label synthetic tones as authentic resonator recordings. Check composition and arrangement copyright before publishing full tablature.

## Browser storage
Practice checklist and journal use localStorage and stay in the visitor's browser. They do not sync between devices. Microphone recording requires HTTPS and user permission.

## Accuracy
Artist guitar descriptions are cautious starting notes, not fully sourced equipment histories. Verify exact makes/models with reliable dated photographs, interviews or archival sources. Product prices and availability should be checked before publication.

## Interactive lesson and authentic audio
Open `interactive-lesson.html` for a 12-bar original Open G tablature study with a note cursor, auto-scroll, note selection, tempo control, restart, pause and loop. The lesson player intentionally does not synthesise guitar audio.

To add a genuine recording:
1. Record the complete study on your own guitar, or obtain a recording with a licence that permits redistribution on your website.
2. Export it as MP3 and place it at `assets/audio/lessons/open-g-slide-study-01-full.mp3` (or edit the path in `assets/audio/manifest.json`).
3. Keep the performance aligned to the 12-bar, 4/4 tab structure. The player maps the full recording duration to the lesson timeline.
4. Do not upload commercial recordings or samples unless the licence explicitly permits hosting and redistribution.

This build uses normal-speed recorded audio. The tempo control changes the recorded playback rate and tablature cursor together. This changes pitch as well as speed; pitch-preserving slow playback is not yet implemented and requires a dedicated time-stretch processor. No sample pack or recording is bundled.

## Artist research library

The artist library now contains researched profiles for the 12 artists in `data/artists.json`. Each profile includes historical context, regional background, musical characteristics, technique notes, tuning cautions, instrument/equipment evidence, listening suggestions, practical study ideas and source links. Claims about exact guitar models and tunings are intentionally qualified where the available evidence is incomplete. The artist profiles are educational guides, not definitive discographies or substitutes for checking the original recordings and archival sources.



## Listening room and artist comparisons

Each researched artist profile now includes a listening room with track-by-track listening prompts and links to find authorised uploads. Commercial master recordings are not bundled or embedded by default. To add a YouTube embed, the maintainer must verify the uploader's authority and applicable rights, then set `listeningMedia.embedApproved` to `true` and provide a valid 11-character video ID. To add local audio, use a file under `assets/audio/` and set `audioRightsStatus` to `cleared` only after documenting the licence, owner and attribution in the corresponding JSON fields. An embed-enabled video is not proof of copyright permission.

Every artist profile also has a paired comparison, with a link to the companion artist and a short listening focus.

## Public-domain song catalogue

`data/songs.json` contains 21 early blues, jazz-blues and related compositions identified in Duke Law Center for the Study of the Public Domain's US Public Domain Day guides (2020, 2021, 2023 and 2024). The `usPublicDomainYear` field records the US entry year only. It is not a worldwide rights clearance. Check UK and other territorial terms, complete co-writer credits, later arrangements and sound-recording rights before publishing lyrics, scores, tabs or recordings. The catalogue offers study prompts, not copied historical arrangements.


## Artist sketch avatars

The artist library and individual profiles now include twelve coordinated, blue-and-cream graphite sketch avatars. These are newly generated interpretive academy illustrations, not archival photographs or verified exact likenesses. They are stored locally in `assets/images/artists/` and included in the service-worker cache for offline access.


## Historical public-domain audio listening room
The Song Library includes three streamed historical recordings sourced from Wikimedia Commons: Mamie Smith & Her Jazz Hounds, “Crazy Blues” (1920); Bessie Smith, “Downhearted Blues” (1923); and the Original Dixieland Jazz Band with Al Bernard, “St. Louis Blues” (1921). Each player links to its Commons file page, which records the public-domain status and provenance. Audio is streamed from Wikimedia rather than bundled locally, so internet access is required and the recordings are not available offline. These are historical listening references, not guitar stems or recordings of the academy's featured slide players.


## Artist Library expansion

The Artist Library now contains 26 profiles. Fourteen new illustrated artist avatars and 56 original educational style-study riffs have been added. Riffs are original exercises, not transcriptions of protected recordings. Artist listening lists are recommendations; no new master recordings are claimed as public domain.

## Slide Guitar Essentials
The `slide-essentials.html` page includes a CSS-animated slide-position schematic, hand-position and muting guidance, material and fit comparisons, an interactive slide-selection helper, Open D/Open G setup notes, and troubleshooting. The selector provides general guidance only; always verify each manufacturer's internal dimensions and sizing chart.
