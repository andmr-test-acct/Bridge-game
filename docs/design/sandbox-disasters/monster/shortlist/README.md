# Destroy it · Monster design handoff

26 December 2026 · Visual shortlist for the main team · [Original brief and game screenshots](https://github.com/andmr-test-acct/Bridge-game/blob/3a718b06f6ceba4ba5a8736ed6e431ea38eef117/docs/design/sandbox-disasters/monster/look-brief.md)

The user shortlisted four looks for the **same Monster disaster**. No winner, selectable skins, strength variants or gameplay changes have been agreed. The next decision is which face and silhouette to take into the game. Compare the two apes side by side, then the two reptiles.

| Direction | Playful | More imposing |
| --- | --- | --- |
| Giant ape | [Rumble](#rumble) treats the deck like a drum | [Crag 2.0](#crag-20) puts his weight behind the blow |
| River reptile | [Pogo](#pogo) is delighted by the bounce | [Rift 3.1](#rift-31) knows where the bridge is weak |

**Tone decision.** The user liked the first two but found them very friendly, then asked for a slightly scarier older-audience option and more colours. They liked the rounded Crag 2.0 and the corrected shoulders in Rift 3.1. Both use a stern brow that conflicts with the original brief’s “no angry eyes”. Confirm that exception before adopting either, or soften the brow while retaining the pose. Keep all four original, with blunt hands, no fangs, claws or horror. Maul is shelved.

## Rumble

![Rumble’s round-eared chooser icon and purple giant ape tapping the bridge](rumble.jpg)

Keep the tiny ears, broad curved shoulders, pale muzzle and crooked smile. The small head against that enormous arm is the joke. Rise head first, bring one rounded fist down like a drum beat three times, then let the ears disappear last. For the 40 px icon keep the ears and muzzle, dropping the nostrils first if necessary.

**Finishing recommendation.** Keep the design. Aim both pupils down towards the strike in the game and mirror the gaze with the target. Use a plum body `#724D80` and pale lilac muzzle and knuckles `#D6A9E8`. Around 17 shapes. Drop the belly patch, then finger lines, before shrinking the face.

## Pogo

![Pogo’s profile icon and smiling long-snouted lavender dinosaur reaching over the road](pogo.jpg)

Keep the long soft snout, paired high eyes, open grin and round back plates. The eyes and crest emerge first. A short arm delivers three surprisingly strong taps, then the crest sinks out of sight. For the icon crop to the profile and keep three scallops. Leave enough space between the two pupils to read at 40 px.

**Finishing recommendation.** Keep the grin and proportions. Give the narrow wrist a little more width only if it disappears at iPad scale. Use warm lilac `#C89DE0` for the body, plum `#724D80` for the plates and `#D6A9E8` for the belly. This replaces the earlier `#B798DD`, which measured 16.71 against an intermediate tension blue. Around 18 shapes. Cut the belly and smallest plate first.

## Crag 2.0

![Crag 2.0 with domed shoulders, a stern face and one heavy fist on the deck](crag-2.jpg)

Preserve the rounded back, head nestled into the shoulders, oval muzzle, curved chest patch and soft knuckles. Avoid the earlier flat shoulders, square jaw and angular chest stripe. The head leads the rise, the shoulders follow, and the bent arm drives three compact downward punches. Sink in the same hunched pose. The icon needs the round ears, brow and contrasting muzzle.

Use charcoal `#404040`, plum chest `#724D80` and ivory muzzle `#DEDCBB`. Around 19–22 shapes. Remove forehead creases and inner ears first. Keep the eye direction legible against the dark brow.

## Rift 3.1

![Rift 3.1 with balanced rounded shoulders, a raised elbow and one compact striking fist](rift-3-1.jpg)

Use this shoulder revision. The user spotted unequal shoulders in 3.0. Match the two shoulder caps in volume, with the striking side flowing into a bent elbow and the resting arm tapering behind the bridge. Keep the compact deep muzzle, upright neck, smirk and three swept plates. Leave sky between chin and arm and under the forearm. Keep the head, eye and plate outline in the icon.

The crest rises first. Strike three times through the bent arm while the far arm stays down. Sink with the crest last. Use graphite `#444249`, plum throat `#724D80`, mauve plates `#C496D7` and pale eye `#D8EDB0`. Around 20–24 shapes. Cut throat seams and finger lines first. Preserve both shoulder contours.

## Drawing and colour checks

These JPEGs are visual references with enlarged icon studies. Draw the chosen design with Canvas curves, circles, ellipses and rounded strokes. Keep image files out of the shipped HTML. The sketches exaggerate the size for comparison. Use the game camera and original scale, about 4 m above the road and a 1 m fist. Reuse the face for the chooser and end card.

Use flat fills, ink `#1E1B2E` and white for eye details. Use the hex values above in preference to sampling the illustrations. The brief reserves slack grey `#9E9E9E` but allows charcoal. Minimum CIEDE2000 distance must be at least 18.

| Fill | Closest sampled colour | ΔE00 |
| --- | --- | ---: |
| `#724D80` | `#08418E` | 20.37 |
| `#D6A9E8` | `#AFCBE7` | 19.69 |
| `#C89DE0` | `#9FBEDF` | 19.23 |
| `#404040` | `#04255A` | 22.09 |
| `#DEDCBB` | `#FFD54F` | 18.97 |
| `#444249` | `#04255A` | 19.72 |
| `#C496D7` | `#EC4899` | 20.05 |
| `#D8EDB0` | `#FFD54F` | 20.16 |

Checked sRGB to CIELAB D65 against all 20 listed colours and 1,001 equally spaced samples per adjacent pair of tension and compression stops, interpolated in sRGB and rounded to 8 bits. Recheck against actual game interpolation if different. Shape counts are estimates. The brief reports 4,629 of 5,000 bytes used across the monster feature, with roughly 2–3 KB for the drawing. Measure a replacement in the build before committing to detail.

## Review in the game

- Retain the existing 1.5 s rise, hits at 1.6, 2.6 and 3.6 s and exit by 5.5 s. Keep one look across Strong, Severe and Extreme. Preserve targeting, loads and physics.
- Use the existing pose from time, strength and target. Mirror the pose and gaze for either side. No random details during replay. In Reduce Motion show the fully raised pose and move only the striking limb.
- Check manual and random targets near both ends and the centre. Keep the body and far arm behind the structure. Only the striking limb crosses the deck. Keep the car, ring and first-break outline visible, including on tall trusses.
- Compare at 40 px and in laptop and 1024 × 768 landscape layouts across daylight, dusk, sunset, grey and red rock, hills and water. Inspect replay and all end cards, including Extreme held with paper confetti.

This handoff contains concept art only. The checks above remain for the implementation team.
