import test from 'node:test';
import assert from 'node:assert/strict';
import { tracks, findLesson } from '../lib/content';
import type { Track } from '../lib/types';

test('curated tracks provide free paths and premium modules', () => {
  const content: Track[] = tracks;
  assert.deepEqual(content.map(track => track.id), ['logica', 'banco-de-dados', 'desenvolvimento-web', 'poo', 'engenharia-de-software']);
  assert.equal(content[0].modules.length, 4);
  for (const trackModule of content[0].modules) {
    assert.equal(trackModule.premium, false);
    assert.equal(trackModule.lessons.length, 3);
  }
  for (const track of content.slice(1, 3)) {
    assert.equal(track.modules.length, 2);
    for (const trackModule of track.modules) { assert.equal(trackModule.premium, true); assert.equal(trackModule.lessons.length, 3); }
  }
  assert.deepEqual(content[3].modules.map(m => m.premium), [false]);
  assert.deepEqual(content[4].modules.map(m => m.premium), [false, true]);
  for (const track of content.slice(3)) for (const trackModule of track.modules) assert.equal(trackModule.lessons.length, 3);
});

test('every lesson has unique identifiers, substantial theory and valid exercises', () => {
  const ids = new Set<string>();
  for (const track of tracks) for (const trackModule of track.modules) for (const lesson of trackModule.lessons) {
    assert.match(lesson.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(ids.has(lesson.id), false);
    ids.add(lesson.id);
    assert.equal(lesson.xp, 30);
    assert.ok(lesson.minutes >= 4 && lesson.minutes <= 6);
    assert.equal(lesson.theory.length, 2);
    for (const section of lesson.theory) assert.ok(section.title && section.text.length > 100);
    assert.equal(lesson.exercises.length, 3);
    const exerciseIds = new Set<string>();
    for (const exercise of lesson.exercises) {
      assert.equal(exerciseIds.has(exercise.id), false);
      exerciseIds.add(exercise.id);
      assert.equal(exercise.options.length, 4);
      assert.equal(new Set(exercise.options).size, 4);
      assert.ok(Number.isInteger(exercise.correctIndex) && exercise.correctIndex >= 0 && exercise.correctIndex < 4);
      assert.ok(exercise.prompt.length > 15 && exercise.explanation.length > 40);
    }
    assert.deepEqual(findLesson(lesson.id), { track, module: trackModule, lesson });
  }
  assert.equal(ids.size, 33);
});

test('lookup starts with primeiros-passos and rejects unknown ids', () => {
  assert.equal(findLesson('primeiros-passos')?.track.id, 'logica');
  assert.equal(findLesson('inexistente'), undefined);
  assert.equal(findLesson(''), undefined);
});

