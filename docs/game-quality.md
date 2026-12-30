# Learning game quality review

## Release baseline

[Revision e9ca864](https://github.com/nirzaf/practice.studytomy.com/commit/e9ca864b6daf1806ae91cfb102d36915f9cbd219) includes 74 games. [CI and deployment](https://github.com/nirzaf/practice.studytomy.com/actions/runs/52775337205) passed. Locally the integrated build passed 611 unit tests, 8 design tests and 152 browser tests without retries. Its optional client 3D chunk measured 253.23 kB gzip. This measurement is a baseline. Visual quality takes priority and there is no fixed size limit.

The initial audit found defects. Two consecutive full game reviews of the corrected client found no new material game defects. The verification history below includes earlier test failures and their resolution. The lesson records carry `needs_review` for curriculum mapping. Checking the content and calculations does not establish endorsement by an exam board.

## Reproducing the evidence

- Run `bun scripts/game-inventory.ts > /tmp/practice-inventory.json` from the repository root. This exports subject, board, alignment metadata, assessment items and answers, objectives, level IDs, tasks, interactions, hints, simulation notes, reachable settings, accepted setups and feedback keys. It does not read learner data.
- The game links below point to specifications generated from the engine. They document the current behaviour. Check the content independently using the original briefs, subject references and a second calculation.
- Run `bun run check`, `bun run test:design` and `bun run test:e2e:built --retries=0`. Keep that build for `bunx --no-install playwright test --config playwright.quality.config.ts`. Set `GAME_REVIEW_DIR` to a new absolute directory per run to keep the screenshots outside the test output.
- The adaptive route tries a wrong answer, repeats it, asks for a hint, tries a different wrong answer, checks the support and remaining hints, then earns recovery XP. Each game visits all five viewport widths (320, 390, 768, 1024 and 1440 CSS pixels) with touch, keyboard commands, reduced motion, game effects muted and WebGL2 unavailable. A level gets one width in this route. The bonus route earns mastery, exercises alternative endings and unscored design tools where available, then corrects an error in the bonus and checks the persisted score. This is local Chromium evidence. This samples widths across levels. Hardware, screen readers and every possible level and width pairing require separate verification.

## Register

The inventory of 30 December 2026 covers 107 games, 856 core levels, 318 adaptive reviews, 107 bonuses and 414 linked practice questions. Their controls reach 926,646 distinct scored settings, of which 1,573 are accepted. These counts detect changes in the rules. They cannot establish correctness by themselves. Unscored design challenges are not counted.

Each row links to the levels, controls, hints and scoring. The counts show core / review / bonus levels, distinct accepted / total scored settings, then linked questions. **Rules tested** means that a second answer key, calculation or interpretation of the task was used to check scoring. **Content read** means that every level, hint and message was read against its passage. Those answers depend on interpretation, so a teacher should confirm them.

The first inventory of 74 games had 558,584 distinct scored settings and accepted 1,071. Early corrections rejected six wrong lunar phases in Orbit Station and one invalid separation in Marlow’s Salvage Lab. The later review below widened the two separating games, which had turned away orders that work.

| Year | Subject | Game                                                                 |    Levels | Accepted / total | Questions | Routes                                 | Audit        |
| ---: | ------- | -------------------------------------------------------------------- | --------: | ---------------: | --------: | -------------------------------------- | ------------ |
|    1 | Science | [The Garden of Discovery](games/garden-of-discovery.md)              | 8 / 3 / 1 |         13 / 385 |         6 | Core, review, bonus                    | Rules tested |
|    1 | Science | [The Travelling Workshop](games/travelling-workshop.md)              | 8 / 3 / 1 |         12 / 910 |         6 | Core, review, bonus                    | Rules tested |
|    1 | Science | [The Lighthouse Letter](games/lighthouse-letter.md)                  | 8 / 3 / 1 |         14 / 279 |         6 | Core, review, bonus                    | Rules tested |
|    1 | Science | [Pip’s Moving Toy Parade](games/toy-parade.md)                       | 8 / 3 / 1 |      12 / 139476 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Tens Harbour](games/tens-harbour.md)                            | 8 / 3 / 1 |        14 / 5633 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [Sami’s Market Stall](games/market-change.md)                        | 8 / 3 / 1 |       23 / 52400 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Array Orchard](games/array-orchard.md)                          | 8 / 3 / 1 |       12 / 39032 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Picnic Sharing Blanket](games/picnic-sharing.md)                | 8 / 3 / 1 |       12 / 82896 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Quilt Quarters](games/quilt-quarters.md)                        | 8 / 3 / 1 |        12 / 1660 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Measure Workshop](games/workshop-measures.md)                   | 8 / 3 / 1 |         12 / 438 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Turning Tile Yard](games/turning-tile-yard.md)                  | 8 / 3 / 1 |        12 / 2668 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Maths   | [The Birdwatch Chart](games/birdwatch-chart.md)                      | 8 / 3 / 1 |        12 / 8197 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [The Rainbow Lunchbox](games/rainbow-lunchbox.md)                    | 8 / 3 / 1 |        22 / 1896 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [Hana’s Healthy Habits](games/healthy-habits.md)                     | 8 / 3 / 1 |         41 / 980 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [The Growing-Up Hollow](games/growing-up-hollow.md)                  | 8 / 3 / 1 |        12 / 3059 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [The Texture Trail](games/texture-trail.md)                          | 8 / 3 / 1 |        14 / 4413 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [The Raincoat Workshop](games/raincoat-workshop.md)                  | 8 / 3 / 1 |        12 / 1096 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [Hedgerow Homes](games/hedgerow-homes.md)                            | 8 / 3 / 1 |        12 / 1044 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [The Sprout Station](games/sprout-station.md)                        | 8 / 3 / 1 |         16 / 914 |         6 | Core, review, bonus                    | Rules tested |
|    2 | Science | [The Season Wheel](games/season-wheel.md)                            | 8 / 3 / 1 |        12 / 1076 |         6 | Core, review, bonus                    | Rules tested |
|    3 | Maths   | [The Hundreds Observatory](games/hundreds-observatory.md)            | 8 / 3 / 1 |       18 / 34366 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [The Parcel Post Office](games/parcel-post-office.md)                | 8 / 3 / 1 |       14 / 41125 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [The Honeycomb Works](games/honeycomb-works.md)                      | 8 / 3 / 1 |        13 / 8784 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [Expedition Supplies](games/expedition-supplies.md)                  | 8 / 3 / 1 |       13 / 15310 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [Potion Measures](games/potion-measures.md)                          | 8 / 3 / 1 |       26 / 16558 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [Festival Grounds](games/festival-grounds.md)                        | 8 / 3 / 1 |       18 / 17293 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [Angle Architects](games/angle-architects.md)                        | 8 / 3 / 1 |        13 / 6311 |         6 | Core, review, bonus, design            | Rules tested |
|    3 | Maths   | [The Library Data Desk](games/library-data-desk.md)                  | 8 / 3 / 1 |       13 / 11709 |         6 | Core, review, bonus, design            | Rules tested |
|    4 | English | [The Clue Lanterns](games/clue-lanterns.md)                          | 8 / 3 / 1 |         13 / 768 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Story Bridge](games/story-bridge.md)                            | 8 / 3 / 1 |         13 / 768 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Word Garden](games/word-garden.md)                              | 8 / 3 / 1 |         13 / 960 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Sentence Forge](games/sentence-forge.md)                        | 8 / 3 / 1 |         13 / 768 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Punctuation Post](games/punctuation-post.md)                    | 8 / 3 / 1 |         13 / 486 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Noticeboard Studio](games/noticeboard-studio.md)                | 8 / 3 / 1 |         13 / 594 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Simile Studio](games/simile-studio.md)                          | 8 / 3 / 1 |        13 / 2112 |         6 | Core, review, bonus, design            | Content read |
|    4 | English | [The Spelling Harbour](games/spelling-harbour.md)                    | 8 / 3 / 1 |        13 / 1344 |         6 | Core, review, bonus, design            | Content read |
|    4 | Maths   | [Plank Bridge Builders](games/plank-bridge.md)                       | 8 / 3 / 1 |         12 / 866 |         5 | Core, review, bonus                    | Rules tested |
|    4 | Science | [The Key Keepers](games/key-keepers.md)                              | 8 / 3 / 1 |         18 / 812 |         6 | Core, review, bonus                    | Rules tested |
|    4 | Science | [Clank’s Bone Workshop](games/bone-workshop.md)                      | 8 / 3 / 1 |        12 / 3628 |         6 | Core, review, bonus                    | Rules tested |
|    4 | Science | [Digby’s Sunny Patch](games/sunny-patch.md)                          | 8 / 3 / 1 |         16 / 358 |         6 | Core, review, bonus                    | Rules tested |
|    4 | Science | [Meadow Web Keepers](games/meadow-web.md)                            | 8 / 3 / 1 |        12 / 1115 |         6 | Core, review, bonus                    | Rules tested |
|    4 | Science | [Dew’s Great Journey](games/droplet-journey.md)                      | 8 / 3 / 1 |         13 / 473 |         5 | Core, review, bonus                    | Rules tested |
|    4 | Science | [The Weather Workshop](games/weather-workshop.md)                    | 8 / 2 / 1 |         12 / 271 |         6 | Core, review, bonus                    | Rules tested |
|    4 | Science | [Lights On in Circuit Town](games/circuit-town.md)                   | 8 / 3 / 1 |         12 / 214 |         6 | Core, review, bonus                    | Rules tested |
|    4 | Science | [Echo’s Sound Studio](games/sound-studio.md)                         | 8 / 2 / 1 |         11 / 230 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Maths   | [The Beam Keeper](games/beam-keeper.md)                              | 8 / 3 / 1 |         12 / 517 |         5 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Greenhouse Rescue](games/greenhouse-rescue.md)                      | 8 / 3 / 1 |         12 / 225 |         5 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Bloom Valley](games/bloom-valley.md)                                | 8 / 3 / 1 |         13 / 369 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [The Life Cycle Nursery](games/life-nursery.md)                      | 8 / 3 / 1 |        12 / 1226 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Marlow’s Salvage Lab](games/salvage-lab.md)                         | 8 / 3 / 1 |        28 / 1439 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Mixture Mission: The Coastal Science Lab](games/mixture-mission.md) | 8 / 3 / 1 |        17 / 1641 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [The Undo Machine](games/undo-machine.md)                            | 8 / 2 / 1 |         11 / 116 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [The Sliding Lab](games/sliding-lab.md)                              | 8 / 3 / 1 |        17 / 1003 |         5 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Sky and Sea Rescue](games/sky-sea-rescue.md)                        | 8 / 3 / 1 |         12 / 489 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Orbit Station](games/orbit-station.md)                              | 8 / 3 / 1 |        12 / 3784 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Skykeepers: Restore the Solar Observatory](games/skykeepers.md)     | 8 / 3 / 1 |         18 / 396 |         6 | Core, review, bonus                    | Rules tested |
|    5 | Science | [Lightkeepers: The Reflection Rescue](games/lightkeepers.md)         | 8 / 3 / 1 |        12 / 1736 |         6 | Core, review, bonus                    | Rules tested |
|    6 | English | [The Moonlit Puppet Post](games/moonlit-puppet-post.md)              | 8 / 3 / 1 |        12 / 2004 |         1 | Core, review, bonus                    | Rules tested |
|    6 | Maths   | [The Mosaic Ferry](games/mosaic-ferry.md)                            | 8 / 3 / 1 |       15 / 86085 |         1 | Core, review, bonus                    | Rules tested |
|    6 | Science | [Firefly Freight Yard](games/firefly-freight.md)                     | 8 / 3 / 1 |         12 / 256 |         1 | Core, review, bonus                    | Rules tested |
|    6 | Science | [The Rainline Radio Club](games/rainline-radio.md)                   | 8 / 3 / 1 |       12 / 21168 |         1 | Core, review, bonus                    | Rules tested |
|    7 | English | [The Shadow Archive](games/shadow-archive.md)                        | 8 / 3 / 1 |         12 / 616 |         3 | Core, review, bonus                    | Rules tested |
|    7 | Maths   | [Kites of Wind Point](games/kites-of-wind-point.md)                  | 8 / 3 / 1 |       12 / 25900 |         3 | Core, review, bonus                    | Rules tested |
|    7 | Maths   | [The Ribbon Loom](games/ribbon-loom.md)                              | 8 / 3 / 1 |      12 / 126920 |         3 | Core, review, bonus                    | Rules tested |
|    7 | Science | [The Field Guide at Lotus Bend](games/lotus-bend.md)                 | 8 / 3 / 1 |         19 / 384 |         3 | Core, review, bonus                    | Rules tested |
|    7 | Science | [The Glowstep Crew](games/glowstep-crew.md)                          | 8 / 3 / 1 |        13 / 3096 |         3 | Core, review, bonus                    | Rules tested |
|    8 | English | [The Courtyard Press](games/courtyard-press.md)                      | 8 / 3 / 1 |        14 / 1816 |         1 | Core, review, bonus                    | Rules tested |
|    8 | English | [The Robot Games](games/robot-games.md)                              | 8 / 3 / 1 |        12 / 1080 |         1 | Core, review, bonus                    | Rules tested |
|    8 | Maths   | [The Lantern Arcade](games/lantern-arcade.md)                        | 8 / 3 / 1 |       13 / 14544 |         1 | Core, review, bonus                    | Rules tested |
|    8 | Maths   | [Windseed Park](games/windseed-park.md)                              | 8 / 3 / 1 |        12 / 6040 |         1 | Core, review, bonus                    | Rules tested |
|    8 | Science | [The Floating Gallery](games/floating-gallery.md)                    | 8 / 3 / 1 |        17 / 4120 |         1 | Core, review, bonus                    | Rules tested |
|    8 | Science | [The Moon Dial](games/moon-dial.md)                                  | 8 / 3 / 1 |         14 / 992 |         1 | Core, review, bonus                    | Rules tested |
|    9 | English | [The Paper Rainmakers](games/paper-rainmakers.md)                    | 8 / 3 / 1 |         14 / 304 |         3 | Core, review, bonus, alternate         | Rules tested |
|    9 | English | [The Vanishing Carriage](games/vanishing-carriage.md)                | 8 / 3 / 1 |        14 / 1476 |         3 | Core, review, bonus, alternate         | Rules tested |
|    9 | Maths   | [Bitwing Cinema](games/bitwing-cinema.md)                            | 8 / 3 / 1 |        14 / 8224 |         3 | Core, review, bonus, alternate         | Rules tested |
|    9 | Maths   | [The Rainwhale Atlas](games/rainwhale-atlas.md)                      | 8 / 3 / 1 |       26 / 17604 |         3 | Core, review, bonus, alternate         | Rules tested |
|    9 | Maths   | [The Walking Grove](games/walking-grove.md)                          | 8 / 3 / 1 |        18 / 1480 |         3 | Core, review, bonus, alternate         | Rules tested |
|    9 | Science | [The Clayback Parade](games/clayback-parade.md)                      | 8 / 3 / 1 |        22 / 1776 |         3 | Core, review, bonus, alternate         | Rules tested |
|    9 | Science | [The Glass Reef](games/glass-reef.md)                                | 8 / 3 / 1 |        16 / 2368 |         3 | Core, review, bonus, alternate         | Rules tested |
|   10 | English | [The Verb Foundry](games/verb-foundry.md)                            | 8 / 3 / 1 |         13 / 672 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | English | [Tomorrow Has Two Doors](games/tomorrow-has-two-doors.md)            | 8 / 3 / 1 |         13 / 448 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | Maths   | [Sugarwing Studio](games/sugarwing-studio.md)                        | 8 / 3 / 1 |        15 / 1102 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | Maths   | [The City in a Drop](games/city-in-a-drop.md)                        | 8 / 3 / 1 |         14 / 758 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | Maths   | [The Rain Graffiti Club](games/rain-graffiti-club.md)                | 8 / 3 / 1 |        14 / 2232 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | Science | [The Ten-Shirt Derby](games/ten-shirt-derby.md)                      | 8 / 3 / 1 |        14 / 3332 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | Science | [The Brass Menagerie](games/brass-menagerie.md)                      | 8 / 3 / 1 |        17 / 2736 |         1 | Core, review, bonus, alternate         | Rules tested |
|   10 | Science | [The Echo Shells](games/echo-shells.md)                              | 8 / 3 / 1 |         15 / 604 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | English | [The Borrowed Minute](games/borrowed-minute.md)                      | 8 / 3 / 1 |         14 / 384 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | English | [Tandem Drift](games/tandem-drift.md)                                | 8 / 3 / 1 |         14 / 672 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | English | [Parcel Zero](games/parcel-zero.md)                                  | 8 / 3 / 1 |         14 / 928 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | Maths   | [The Hollow Sea](games/hollow-sea.md)                                | 8 / 3 / 1 |         15 / 428 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | Maths   | [Afterimage Harbour](games/afterimage-harbour.md)                    | 8 / 3 / 1 |        20 / 1636 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | Maths   | [The Foldaway Sky](games/foldaway-sky.md)                            | 8 / 3 / 1 |        14 / 4688 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | Science | [Neon Ravine](games/neon-ravine.md)                                  | 8 / 3 / 1 |        14 / 2304 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | Science | [The Hush Line](games/hush-line.md)                                  | 8 / 3 / 1 |        15 / 2331 |         1 | Core, review, bonus, alternate         | Rules tested |
|   11 | Science | [The Last Green Roof](games/last-green-roof.md)                      | 8 / 3 / 1 |        14 / 1152 |         1 | Core, review, bonus, alternate         | Rules tested |
|   12 | English | [A Room in Words](games/room-in-words.md)                            | 8 / 3 / 1 |        14 / 4416 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Maths   | [The Sideways City](games/sideways-city.md)                          | 8 / 3 / 1 |        14 / 6496 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Coupling Yard](games/coupling-yard.md)                          | 8 / 3 / 1 |         14 / 528 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Glass Detective](games/glass-detective.md)                      | 8 / 3 / 1 |        14 / 3696 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Noon Gate](games/noon-gate.md)                                  | 8 / 3 / 1 |         14 / 384 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Invisible Seats](games/invisible-seats.md)                      | 8 / 3 / 1 |        25 / 2304 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Enthalpy Hotel](games/enthalpy-hotel.md)                        | 8 / 3 / 1 |        14 / 5950 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [Carbon Tailor](games/carbon-tailor.md)                              | 8 / 3 / 1 |         22 / 716 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Colour of Ash](games/colour-of-ash.md)                          | 8 / 3 / 1 |       14 / 15792 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   12 | Science | [The Midnight Leaf](games/midnight-leaf.md)                          | 8 / 3 / 1 |        14 / 1684 |         1 | Core, review, bonus, alternate, design | Rules tested |
|   13 | Maths   | [Meridian Relay](games/meridian-relay.md)                            | 8 / 3 / 1 |        13 / 1404 |         4 | Core, review, bonus, design            | Rules tested |

## Review of all 107 games, December 2026

This review covers the 33 games added since the first register as well as the original 74.

### What was wrong and is now corrected

| Area                    | Correction                                                                                                                                                                                                                | Evidence                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Separating mixtures     | Marlow’s Salvage Lab and Mixture Mission turned away correct orders of separating. They now accept 28 and 17 settings, up from 16 and 15.                                                                                 | `lib/games/separating-orders.test.ts`                         |
| Year 2 and Year 3 games | Wrong or misleading feedback, food and activity advice, clock hands, and property tests.                                                                                                                                  | `lib/games/primary-content.test.ts`                           |
| Year 4 English games    | Grammar, spelling, vocabulary and hints that were wrong or gave the answer away.                                                                                                                                          | `lib/games/year4-english-answers.test.ts`                     |
| Pictures                | Balance, season, supply, sharing, growth, sound, lunchbox and festival scenes disagreed with their numbers or facts. The harbour lighthouse leaned because one side was too short.                                        | `components/learning/games/scenes/truthful-pictures.test.tsx` |
| Practice questions      | A matching question had two right answers and accepted one. Fair answers such as “bedtime”, “roots”, “p.m.” and “quotation marks” were rejected. Eight wrong choices had no feedback. Several hints gave the answer away. | `lib/iprimary/practice-answers.test.ts`                       |
| Lesson text             | “It’s always means it is” ignored “it has”. A parallelogram was said never to have a line of symmetry, which is untrue of a rhombus. The ten Grade 12 lessons repeated the game’s opening and did not teach.              | `lib/iprimary/practice-answers.test.ts`                       |

### Independent answer key

`lib/games/primary-answer-key.test.ts` holds a second answer for all 288 levels of the 24 Year 2 and Year 3 games. Sums are worked out from the numbers in each story. The test scores every setting a learner can reach with both the game and the key. They agreed on every one. Changing two answers in the key on purpose made the test fail, as it should.

### Pictures

38 games gained illustrated scenery and the eight English games were redrawn. The eight English games also had plain block models as covers. They now have drawn covers with Tomy and each game’s own character. All 107 covers were viewed side by side.

### Still open

- The eight Year 4 English games need a teacher’s confirmation, because their answers depend on reading a passage.
- Curriculum mapping is still marked `needs_review`. No exam board has approved the content.
- The third hint for the eardrum in Echo’s Sound Studio says the eardrum is “the last thing to vibrate”. The middle ear bones and inner ear vibrate after it. The hint is recorded speech, so changing it needs a new recording.
- These models are simplified on purpose: Orbit Station uses a 28-day Moon cycle, Sky and Sea Rescue uses 10 N per kg, Sugarwing Studio uses 22/7 for π and Skykeepers’ sundial is at a northern site.
- The covers of the eight English games are simpler drawings than the painted covers of the other 99.
- Checks ran in Chromium with emulated phone sizes. No physical phone, tablet or screen reader was used.

### Results

| Check                                                 | Result                                                     |
| ----------------------------------------------------- | ---------------------------------------------------------- |
| `bun run check`                                       | Passed: curriculum, unit tests, types, lint and formatting |
| Quality suite                                         | 428 passed, 0 failed                                       |
| Full browser suite against the built site             | 211 passed, 0 failed                                       |
| `bun run test:design`                                 | 8 passed, 0 failed, in the installed Chrome                |
| Home page with axe at 320, 390, 768, 1024 and 1440 px | No overflow and no undersized control                      |

## Corrections to scoring and feedback

- The Beam Keeper used the opposite scale for the west wall slider. A 75° opening required a 105° setting. The long beam also measured 222 SVG units against the normal 196. The revised controls measure from the wall. The two lengths now use 110 and 220 units, and a dashed extension links a nearer boat to the scale.
- The Sliding Lab clipped every distance over 50 cm to the same stop. A 15 cm card ramp gave 61 cm because 4.1 × 15 rounded down in floating-point arithmetic. The revised trial view fits 75 cm, and integer tenths give 62 cm for that trial. These rates belong to the simulation. They are not universal material constants.
- The original scored reducer guarded input domains only on games with design challenges. Regression tests exercise malformed choices, out-of-step, out-of-range and non-finite values, and extra keys. Independent bonus solutions and ending comparisons must remain reachable.
- On narrow displays the automatic voice panel could hide the explanation and next action. The mobile game keeps the celebration and offers voice praise on tap.

## Corrections and checks after syncing main

I integrated the coaching update and the Practice Lab feedback assertion through [7c5d689](https://github.com/nirzaf/practice.studytomy.com/commit/7c5d689). The first integrated pass after fixing four browser failures passed 667 unit tests, 8 design tests, 161 built-site browser tests and 296 extended browser tests with zero retries. Later review results for the artwork and lessons are recorded separately below.

- The extended checks add one scene layout test and one responsive test per game. The former checks the text bounds of 2,685 SVG frames. The latter records five sizes of each opening picture and two sizes of each available WebGL2 model. It tests keyboard rotation and a return to the flat picture. The two checks complement the adaptive and bonus routes.
- Orbit Station uses one consistent Moon phase for a day in the simplified month. Skykeepers treats a pin on the terminator as a boundary. Its movable shadow demonstration uses the same lamp direction and post geometry in the drawing and model. The archive now shows both selected centres.
- The early science revisions distinguish roots, shoots and leaves, reproduce the selected light sources, show movement and model named sound media. The upper grades include fixes for cargo sorting, cumulative rainfall, possible routes through a parcel depot and wave timing. The Sideways City labels now leave the stops and axes readable.
- The linked lesson review covers 218 assessment items. Corrections include the force direction and magnitude in the parachute trial, a closed switch for a working lamp, chart scales, plant fertilisation, and feedback that names the actual answer. The review kept question IDs and checked the existing answer keys. An explicit task model and independent examples provide evidence for an answer within that task. They do not establish official curriculum approval.
- The hundred grid now reads the entered value before Tomy resets the idle timer. Keyboard deselection also uses the currently shaded cells. The built-site tests retain the immediate edit and check the subsequent keyboard adjustment.
- Each game has original landscape cover artwork in two resolutions. Cards load it as they approach the viewport. The title remains the link name and the original guide is available if the image fails. The pictures illustrate the story. The controls, accessible descriptions and playable scenes carry the actual instructional model.

## Independent checks

- In Years 1, 4 and 5 the checks include plant structures, animal skeletons, light paths, sound media, circuit conditions and separation methods. See `grade1-4-science-models.test.ts`, `primary-measurement.test.ts`, `grade5-orbit-salvage.test.ts` and `skykeepers.test.ts` in `lib/games`. Lightkeepers now limits straight rays to the museum air and gives separate feedback for the cardboard tunnel and the two-mirror periscope.
- The Year 6–8 review checked 273,597 settings against 177 valid answers in 13 games. Firefly Freight Yard and The Rainline Radio Club have separate full-domain checks in `grade6-labs.test.ts`. The Lantern Arcade now reads two-digit numbers without an extra zero hundreds place.
- For Years 9–10, independent checks covered 33,232 and 11,884 settings respectively. The Year 11 review compared 14,523 settings with a separate answer key. The Grade 12 briefs and independent calculations yielded 159 accepted configurations in 41,966 scored settings. The design challenges check constraints separately from the scored levels.
- Lightkeepers and Mixture Mission now depict the apparatus in use and the outcome of the trial, including an incorrect prediction. The latter distinguishes a dissolved substance from sediment, shows the sieve and filter contents and follows the selected graph. Their scene tests include the selectable settings and model geometry.
- On narrow cards Tomy can settle over a decorative part of the illustrated link. The game name, mission, syllabus tags and Play action remain protected. The original cover files stay unchanged. The phone regression places the mission at the avatar’s resting position before checking the clearance.
- A clock drag failed while the dial was still moving on the page. The test now waits for a stable dial, grips inside the minute hand and asserts exactly 15 minutes of clockwise motion. The isolated built-site case passed 16 times without retries.

## Final scene and content review

- In Toy Parade, the two starting figures used to overlap the lane names. Labels now stay to the left of both lanes during the race. Meadow Web reserves arrows for feeding relationships and shows light reaching the producer separately. In The Walking Grove the camera now keeps the eighth animal’s spots visible after turning the model.
- The primary reading check covered 25 games and 145 questions. The upper years account for the other 49 games and 73 questions. Examples of corrections include roots on a particular rose, the habitat of a waterlily, partial eclipses, neutral buoyancy, reflected rays, changes of speaker in past-tense questions and food routes that survive the loss of a shared species. The original answer keys and IDs remain in place.
- The Grade 12 design tasks and final scored levels share a stage number. Outcome text that needs a specific set of controls now checks the mode as well. This prevents missing counts in The Colour of Ash and an irrelevant single-cell pressure in The Midnight Leaf. The spoken form of C₇H₁₆ names seven carbon atoms and sixteen hydrogen atoms. All 24 new recordings and one updated clip decoded successfully with FFmpeg. They use Kokoro’s British English bf_emma at 0.90×. Dynamic speech still uses the device voice.
- In a separate 320 × 740 browser pass, twelve games were scrolled until their first diagram and later their solved feedback occupied the ordinary dock position. Tomy stayed clear of both after scrolling settled. The dock uses a compact, approximately 30 px button in the page margin when the game leaves no full-size space. Help still opens from it. Manually pinned positions remain under learner control. A full-element screenshot can capture Tomy in transit. The settled viewport checks are the evidence for clearance.
- The client’s optional 3D bundle measured 254.64 kB gzip, up from 253.23 kB at 7c5d689. In Chromium at 390 × 844, the bundle loaded only after selecting 3D. Three interleaved Mixture Mission runs gave median times of 838 ms before and 840 ms after from selecting 3D to a mounted canvas with the loading message gone and two animation frames elapsed. These are local software-rendered samples. They exclude physical device and network guarantees.

## Verification history

One earlier test measured only oscillator playback. Extending the check to sampled effects exposed Tomy’s separate greeting. The test now uses the companion’s mute button first, checks game effects while muted and exercises normal audio separately. Another run timed out waiting for Mixture Mission under five parallel review workers alongside four built-site workers. The model chunk returned HTTP 200 in 104 ms. Another parallel run reached the model but exceeded the same five-second assertion in Rainline Radio, The Ribbon Loom, The Shadow Archive and The Lantern Arcade. The stage chunk returned HTTP 200 in each case. The second review returned to the configured three workers and retained the same assertions and zero retries. Simultaneous software-rendered sessions can exceed five seconds on this machine.

Two other test failures involved pointer coordinates while the page was moving. The ruler check now waits for the scale, targets the handle and drags beyond the measured end before asserting 50. The touch cancellation check hit-tests the settled avatar before dispatching raw touches. They passed ten and twelve consecutive focused runs respectively. Neither correction changed the app.

Each complete run checks all 74 games in the built site and in four extended browser scenarios per game. The extended captures comprise 885 scored outcomes, 370 opening pictures, 112 WebGL2 views, 34 alternative ending comparisons and 10 design results. A pixel check samples the actual 3D frames to detect blank canvases. The scoring inventory and the UI checks exclude official curriculum sign-off. Automated accessibility checks do not establish the experience with a physical screen reader.

## Results for the corrected client

| Local verification                                                                    |    Review A |    Review B |
| ------------------------------------------------------------------------------------- | ----------: | ----------: |
| `bun run check` including unit tests                                                  |  709 passed |  709 passed |
| `bun run test:design`                                                                 |    8 passed |    8 passed |
| `bun run test:e2e:built --retries=0`                                                  |  166 passed |  166 passed |
| `bunx --no-install playwright test --config playwright.quality.config.ts --retries=0` |  296 passed |  296 passed |
| Expected screenshots present and valid per game                                       | 1,411 total | 1,411 total |

Both reviews covered all 74 games, including 56 optional 3D models. The table records the completed runs. The earlier attempts listed above are separate. No new material game defect was found in either review. The 3,660 browser files matched byte for byte across both reviews and the rebuild after the two test corrections. The inventory comparison detected no changes in the 558,584 distinct scored setups or the 1,064 accepted setups between reviews.

Both resolutions of every cover matched the recorded hashes. All 148 game and discovery pages returned HTTP 200 locally and included the correct hero image, Open Graph image and Twitter image. The guest checks cover local XP, recovery paths and endings. They do not verify signed-in LMS synchronisation. Official board mapping is still marked `needs_review`.

## Mobile search during rollout

The [catalogue release](https://github.com/nirzaf/practice.studytomy.com/actions/runs/52793537244) exposed a loading issue outside the playable scenes. The top bar search test passed on retry after initially reporting a document width of 968 px at a 390 px viewport. With stylesheets unavailable, the browser used the image’s 960 px width plus the default body margin. The new test reproduced the exact overflow. The server-rendered image now constrains its width to the container and preserves its aspect ratio while styles load. Neither the WebP files nor the game rules changed.

The new test and the original top bar search each passed six times in the rebuilt app without retries. A separate Chrome check of the seven illustrated search results for “light” measured a 390 px document with the stylesheets blocked, immediately after mobile search and after the fonts settled.

The first built run with the new test passed 166 tests and exposed a separate place-value drag measured while the page was scrolling. The test now waits for the model, drags between adjacent unequal digits, checks both destinations and still verifies undo and reset. It passed 12 focused runs. The final local run passed 709 unit tests, eight design tests, 167 built-site tests without retries and 296 extended browser checks without retries. All 3,660 client files matched across the built and extended suites.

On the [first release](https://github.com/nirzaf/practice.studytomy.com/actions/runs/52793537244), the VPS rejected the archive before switching revisions. After a backup, the receiver accepted a maximum compressed size of 96 MiB and retained its extraction, checksum and path checks. The deployment job then passed. Production checks matched all 148 WebP hashes and all 148 page previews. The records API had an older 28-question catalogue. Its replacement loaded the 101 questions shared by both site revisions. The API suite passed on an isolated PostgreSQL 19 database. The public unauthenticated GET returned 401 and the preflight returned 204.

## Reference register

- [Pearson iPrimary mathematics](https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/SpecificationandSampleAssessments/iPrimary-Mathematics-Curriculum_Overview.pdf) and the [English national curriculum maths programme](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study) inform fraction comparison, measuring angles and interpreting turns. The latter is a cross-check for the mathematics.
- [Pearson iPrimary science](https://qualifications.pearson.com/en/qualifications/edexcel-international-primary-curriculum/science-2018.html), [Cambridge Primary Science 0097](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/science/) and [primary science programmes of study](https://assets.publishing.service.gov.uk/media/5a806ebd40f0b62305b8b1fa/PRIMARY_national_curriculum_-_Science.pdf) provide background on scientific enquiry, fair testing and friction. See also the [local science brief](SCIENCE_CURRICULUM_SPEC.md).
- The Sri Lankan Ministry’s [Grade 6 maths syllabus](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/44792/mod_resource/content/3/EG6_mat_Syl.pdf#page=11), [Grade 8 lunar science chapter](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/44137/mod_resource/content/2/Eg8_Sci_Chapter14.pdf#page=10) and [NASA eclipse guide](https://science.nasa.gov/moon/eclipses/) inform number work, lunar phases and eclipse geometry.
- The [Grade 9 maths teacher guide](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/43424/mod_resource/content/2/EG9_Mat_tim.pdf#page=40), [Grade 10 English guide](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/41283/mod_resource/content/2/sg_g10_eng_tim.pdf) and [Grade 11 maths resources](https://e-thaksalawa.moe.gov.lk/lcms/course/view.php?id=799&lang=en) give the secondary curriculum context.
- The Grade 12 game scripts specify the challenges. Cross-checks include OpenStax on [molecular structure](https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity), [enthalpy](https://openstax.org/books/chemistry-2e/pages/5-3-enthalpy), [alkane names](https://openstax.org/books/organic-chemistry/pages/3-4-naming-alkanes) and [water transport](https://openstax.org/books/biology-ap-courses-2e/pages/23-5-transport-of-water-and-solutes-in-plants).
