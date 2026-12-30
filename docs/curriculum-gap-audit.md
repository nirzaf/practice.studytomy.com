# Curriculum gap register — increment 1

Initial baseline: cloud main `3849f85` (30 December 2026). This increment was subsequently synchronised with main `a760033`, preserving upstream visual, scoring and Tomy improvements plus its separately authored 16 Year 2 games. The initial baseline contained 74 distinct games, and main subsequently added 16 Year 2 games. This branch adds one new game, Meridian Relay, to the resulting 90-game base without removing or renaming old games. Count game IDs, not levels, questions or board tags.

The generated [authored-objective matrix](../records/curriculum-gap-matrix.csv) records each existing authored objective, its primary curriculum, grade, subject, unit, lesson, associated game, reference information and review status. Regenerate with `bun run scripts/build-curriculum-gap-matrix.ts` after any lesson change. The separate 147 Year 5 Maths Practice Lab objectives are included as practice-and-assessment, not counted as individual games. Official codes in the game rows are lesson-level references, not automatically one-to-one matches.

## Actual repository inventory after this increment

| Primary curriculum | Grade/year |       Games | Status                                                                   |
| ------------------ | ---------- | ----------: | ------------------------------------------------------------------------ |
| Pearson iPrimary   | 1          |           4 | Science only; partial                                                    |
| Pearson iPrimary   | 2          |          16 | Maths and Science; partial                                               |
| Pearson iPrimary   | 3          |           0 | Missing dedicated grade content                                          |
| Pearson iPrimary   | 4          |           9 | Maths and Science; partial                                               |
| Pearson iPrimary   | 5          |          12 | Maths and Science plus 48 separate practice lessons; partial             |
| Pearson iPrimary   | 6          |           0 | Missing dedicated grade content                                          |
| Sri Lanka national | 1–5        |           0 | No dedicated national grade catalogue; shared tags not proof of coverage |
| Sri Lanka national | 6          |           4 | Partial                                                                  |
| Sri Lanka national | 7          |           5 | Partial                                                                  |
| Sri Lanka national | 8          |           6 | Partial                                                                  |
| Sri Lanka national | 9          |           7 | Partial                                                                  |
| Sri Lanka national | 10         |           8 | Partial                                                                  |
| Sri Lanka national | 11         |           9 | Partial                                                                  |
| Sri Lanka national | 12         |          10 | Partial                                                                  |
| Sri Lanka national | 13         |           1 | First game, partial                                                      |
| Cambridge Primary  | 1–6        | 0 dedicated | 40 shared filter-tagged games; individual mappings need review           |

Totals: **91** game pages; **254** game-lesson authored objective records; **147** Year 5 practice objectives; **401** authored objective records combined. Pearson filter: 41 games; Cambridge filter: 40; Sri Lanka filter: 87. The same games can occur under multiple filters; those counts cannot be summed. All 254 game-lesson objectives are in lessons marked `needs_review`. The Year 5 practice references preserve their existing statuses. The complete official objective denominators for these curricula are not established; official coverage percentages and total official objectives must stay unknown until source inventories and mapping checks exist.

## Source gate

- Sri Lanka: [NIE official syllabi](https://www.nie.lk/selesyll), [teachers' guide index](https://nie.lk/seletguide). The first game uses [NIE GCE Advanced Level Combined Mathematics syllabus, first print 2017](https://nie.lk/pdffiles/tg/eALSyl%20ComMaths.pdf), printed pp. 5 and 26, Grade 13 Term I and competency 18. Recheck curriculum editions before certifying broader alignment, particularly primary grade changes.
- Pearson: public [Year 2 Science sample scheme](https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Science/2018/TeachingandLearningMaterials/iPrimary-Science-Example-SoW.pdf) includes objective codes that can guide original practice; the [full programme](https://qualifications.pearson.com/en/qualifications/edexcel-international-primary-curriculum/science-2018.html) is subscription-restricted. Public [mathematics overview](https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Brochure/iP%20Overview.pdf) includes Year 2 multiplication/division, not a complete objective inventory.
- Cambridge: [public programme scope](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/) identifies subjects; [classroom support](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/classroom-support/) and the [School Support Hub](https://www.cambridgeinternational.org/support-and-training-for-schools/support-for-teachers/school-support-hub/) describe restricted stage-level framework access. Shared labels are not signed-off curricular alignment, and dedicated Cambridge content should only be reintroduced from authorised evidence.

The connected Studytomy resource-library folder metadata confirms national Grades 6–13 and international primary candidate source collections. Metadata does not establish rights, edition correctness, or completeness. No private book, exam paper, teacher answer key or copyrighted asset was copied, extracted, indexed or published; no private Drive link is exposed here. Public references are used only to establish factual topics for original games.

## Grade 13, first verified topic gap

Meridian Relay introduces selected straight-line skills in source competency 18:

| Source competency | Game skill                                                         | Extent                                                                                                          | Status                                      |
| ----------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 18.1              | Integer-gradient non-vertical equations from two points            | 9 gradients × 13 intercepts; no vertical or general-form equation solving in gameplay                           | Implemented subset, educator review pending |
| 18.2              | Exact intersection followed by a line through an additional marker | Unique non-parallel crossings with integer coordinates in playable cases                                        | Implemented subset, educator review pending |
| 18.4              | Parallel and perpendicular gradient relationships                  | Finite nonzero reference gradients for perpendicular cases; horizontal/vertical distinction explained in lesson | Implemented subset, educator review pending |
| 18.3, 18.5        | Relative position, distances, parametric lines and angle bisectors | No new game coverage                                                                                            | Missing                                     |

The complete competency 18 is not declared complete. The original game has eight increasingly demanding levels, three adaptive review cases, two valid alternative finale routes, a bonus, an unscored design bench and four separately authored practice questions. Existing shared game progress and guest access are reused. A 2D coordinate board, touch drag handles and shared keyboard-operable controls feed the same exact line model as the optional 3D view. The cover artwork and map graphics are original, without external asset downloads. Text narration and the established device-voice fallback are provided. The offline Kokoro recording attempt was stopped when its dependency attempted unapproved telemetry; none of the partial recordings are included. Existing recorded audio is unchanged.

## Next cycle priorities

1. The parallel Year 2 release now contains Texture Trail and Raincoat Workshop, so evaluate those against public sample objectives C2.1C, C2.1F and C2.1G before adding new Year 2 materials games. Do not duplicate them; fill only documented remaining gaps.
2. Grade 13 remaining straight-line gaps (18.3 and 18.5), then integration competency 16 and other Term I subject topics. Preserve distinct A-level subject and stream labels when adding supported subjects.
3. Sri Lanka Grades 1–5, Pearson Years 3 and 6, and Cambridge Stages 1–6: obtain exact approved frameworks/teaching guides and verify grade-by-grade objective lists. Inventory missing subjects beyond the existing Maths, Science and English scope before claiming full coverage. Do not invent objective codes.
4. Reconcile existing games and 147 separate Year 5 practice objectives against an approved full inventory. Reuse or adapt games only after checking individual alignment and grade-specific terminology. Extend the generated matrix with each precise source mapping and educator decision.

No curriculum lane is declared complete until the authorised official objectives have been inventoried and every mapping reviewed. Each meaningful batch requires independent subject checks, exhaustive reachable setup checks, real-browser interaction, mobile and desktop visual review, regression checks and updated documentation before release.

## Current verification and release boundary

Meridian's rule tests independently enumerate all 117 possible settings for each scored case, check all expected accepted configurations, reject every initial configuration, verify both endings, and validate clipping and finite 3D geometry. Whole-repo unit verification against 6617bc5 passed 715 tests; both production builds passed and the earlier local SSR verified the Grade 13 route. After integrating a760033, the combined suite passed 763 of 764 tests. The remaining failure comes from the upstream Year 2 release: sixteen games have no required 480px/960px WebP covers, including Tens Harbour. Meridian has both responsive cover files. The cover validation has not been weakened and the missing upstream covers are explicitly outstanding.

The local browser launch could not create its process socket in the managed execution environment. Hosted CI includes a full mobile game journey plus explicit desktop and mobile visual trace cases; their real-browser results and screenshot review remain pending. Do not label these as passed until observed. Main and production are unchanged by this feature PR.
