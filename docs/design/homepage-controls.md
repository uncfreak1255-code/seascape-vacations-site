# Historical study — Homepage candidate — November 3, 2026

For current layout, type, controls and states, use [v4 components](v4-components.md). The approvals, holds and rollback notes below apply only to this study.

Sawyer selected the local `oasis-clarity/candidate-preview.html?variant=after&concept=controls&capture=1` direction: B simple Previous/Next controls, enlarged supporting/card text, current native trip form, existing Instrument Serif/Poppins fonts, and the Oasis clarity derivative with foreground chair water spots removed. The segmented search trial and thumbnail reel are excluded. Publication is held pending release approval.

Controls replace the thumbnail strip after JavaScript initializes; without JavaScript the eight ordinary property links remain available. Keep manual selection, immediate keyboard changes, reduced motion, each home's identity, named failed-photo state and date/guest continuity. Controls match Airbnb photo arrows: solid white 32px circles inside 44px hit areas, thin ink chevrons, float shadow, no outline ring; position uses a bottom row of small white dots (active opaque); `Home N of 8` stays visually hidden with the existing spoken status. Hover-capable pointers reveal arrows on hero hover/focus; touch keeps them visible. Focus-visible uses the Air blue ring.

Hero supporting text is 16px/1.55; captions 15px/1.55; collection introduction and card descriptions 15px/1.6; card factual labels 13px/1.5 with .04em tracking. Only the homepage Arrival label becomes weight 500. No font, input or search-layout replacement.

## Invariants and acceptance (written before implementation)

- The edited photograph must depict the same Oasis pool, furniture, fence, plants and yard. Compare the Hostaway original and approved cleaned master visually; reject reconstructed features. Gallery/catalog photos and canonical property facts stay unchanged. This is a cosmetic derivative, not recovered 4K detail.
- The hero downloads one responsive WebP: desktop 1400×934 at most 234440 bytes; mobile portrait 662×1024 at most 95432 bytes (the previous asset sizes). Fresh mobile network proof must exclude the desktop derivative. No field-speed improvement is claimed from bytes alone.
- All eight homes retain their own photo, caption and trip-aware property link. Browser tests must reject a wrong-home replacement, delayed older selection, broken keyboard focus, lost dates/guests, overflow or inaccessible controls.
- The new visible-controls test must fail on the original strip before source changes, then pass on the candidate. Run release verification, the complete visual/axe suite and performance budgets. Capture desktop/mobile output and compare it to the selected candidate.
- This task prepares a reviewable branch/PR only. Do not merge, publish or deploy it.

## Photo provenance

Original: https://bookingenginecdn.hostaway.com/listing/51916-189511-g2tWgjqFm-DXPRc0ll2k1u87aWIKNZm6tOyz9KhGrnc-64dfdf914c559 (1349×900 available JPEG). Reviewed November 3, 2026 against the canonical Oasis photo; only clarity/color retouch and foreground white-spot cleanup were requested. Separate visual review found the same material features and arrangement, with inferred fine texture remaining a limitation.

Cleaned master SHA256: `2019a0271d32fcc86af2e91e0e12d0f95f854d41cd79785dec7f88b1ec65f3fe` (1535×1024). Desktop resize 1400×934; mobile crop left498/top0/662×1024; Sharp WebP quality75, effort5.

- `hero-clarity.webp`: 201762 bytes; SHA256 `0c30c5e85fa394c7c37ccfd6bae3f336bdc30cc2904f4929ddc96018673c9cf5`.
- `hero-clarity-mobile.webp`: 92136 bytes; SHA256 `7786b7d4d709645d9a6400e24bf8d26bd0c2f9f327d25d4dfa366143547998a9`.

## Verification checkpoint

The new visible-controls browser test failed on the original strip, then passed with B on desktop/mobile. Focused scene, keyboard, failure, latest-choice and trip tests passed. The full release verifier passed 1362 unit tests and its remaining checks. Fresh 1440×900 and 390×844 screenshots match the selected direction, with no overflow or script errors; mobile fetched only the mobile hero. Separate design review: Approved with edge (existing dense desktop fan); Voice Editor: Approved. Matt Standards and Spec reviews found no defects in implementation head 7bab59fcc9a1bd3761f5c2356126fb56aaa32819, against originating issue #867.

Lighthouse's existing ceilings passed for eight budgeted routes (three samples each). After obsolete strip handlers were removed, the affected homepage was measured again: script 77499 bytes (112 below prior baseline), stylesheet 61256 (1322 above). The existing ratchet records that intentional CSS cost for selected controls/focus/type. Hero savings are 32678 desktop bytes / 3296 mobile bytes; this does not establish field LCP. No LCP, CLS, TBT or image ceiling was relaxed. Only the homepage screenshot baselines were refreshed through workflow run 41744647436. Final visual/native PR checks remain release prerequisites; publication stays held.
