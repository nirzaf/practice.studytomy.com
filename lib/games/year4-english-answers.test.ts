import { describe, expect, test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import { clueLanterns, lanternControls } from './clue-lanterns';
import { allLevels, levelById } from './engine';
import { sentenceForge } from './sentence-forge';
import { spellingHarbour } from './spelling-harbour';
import { storyBridge } from './story-bridge';
import type { GameDefinition } from './types';
import { wordGarden } from './word-garden';

/** Every option a learner can pick on a level, as control and label. */
function options(game: GameDefinition, id: string, key: string) {
  const control = game
    .controls(game.design?.id === id ? game.design : levelById(game, id), {})
    .find((item) => 'key' in item && item.key === key);
  if (!control || control.kind !== 'choice') throw new Error(`${id} ${key}`);
  return control.options.map((option) => option.label);
}

describe('Year 4 English answers', () => {
  test('a wrong prediction never repeats something the character just did', () => {
    for (const level of allLevels(clueLanterns)) {
      const next = lanternControls(level).find((item) => item.key === 'next');
      for (const option of next?.options ?? [])
        if (option.tag)
          expect(option.label).not.toMatch(/(?<!anyone )again$|another breath/);
    }
  });

  test('time openers that fit both tenses are never marked wrong', () => {
    // “Today, Mabel dug a tunnel” and “Every morning, the mole dug” are correct.
    const finale = levelById(sentenceForge, 'sentence-forge-l8');
    const accepted = everySetup(sentenceForge, finale).filter(
      (setup) => sentenceForge.evaluate(finale, setup).ok,
    );
    expect(accepted).toEqual([
      { opener: 'yesterday', verb: 'dug', ending: 'because-needed' },
      { opener: 'now', verb: 'digs', ending: 'because-needs' },
    ]);
    for (const [id, key] of [
      ['sentence-forge-l5', 'time-phrase'],
      ['sentence-forge-l8', 'opener'],
      ['sentence-forge-design', 'adverbial'],
    ])
      for (const label of options(sentenceForge, id, key))
        expect(label).not.toMatch(/^(Every|Today)/);
  });

  test('a present-tense gap says so, because “she hammered every day” is correct too', () => {
    for (const level of allLevels(sentenceForge))
      for (const control of sentenceForge.controls(level, {}))
        if (/every (day|spring)/.test(control.label.replace('digs every', '')))
          expect(control.label).toStartWith('Present tense: ');
  });

  test('word choices come from the sentence on the board', () => {
    for (const level of allLevels(sentenceForge)) {
      if (level.mode !== 'classes') continue;
      const prompt = String(level.goal.prompt).toLowerCase();
      for (const control of sentenceForge.controls(level, {}))
        if (control.kind === 'choice')
          for (const { label } of control.options)
            expect(prompt).toContain(label.toLowerCase());
    }
    const { prompt } = levelById(wordGarden, 'word-garden-r1').goal;
    for (const label of options(wordGarden, 'word-garden-r1', 'clue'))
      for (const word of label.split(' '))
        expect(String(prompt).toLowerCase()).toContain(word);
  });

  test('big and large are taught as equal, not as two sizes', () => {
    const text = JSON.stringify([wordGarden.recap, wordGarden.levels]);
    expect(text).not.toMatch(/big, large|bigger than big|between big/);
  });

  test('the hedgehog story and the spelling hint do not contradict themselves', () => {
    const story = JSON.stringify(
      storyBridge.controls(levelById(storyBridge, 'story-bridge-r1'), {}),
    );
    expect(story).toContain('too heavy to carry down the steep hill');
    expect(story).not.toContain('too steep to climb');
    expect(
      levelById(spellingHarbour, 'spelling-harbour-l2').hints.join(' '),
    ).not.toContain('Only one p');
  });
});
