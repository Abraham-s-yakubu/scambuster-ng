import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCourse, allLessons, findLesson } from '../src/utils/course.js';
import {
  emptyProgress,
  starsFor,
  recordLesson,
  recordPractice,
  getStreak,
  dayKey,
  isLessonUnlocked,
  getNextLesson,
  getTotals,
  sanitizeProgress,
} from '../src/utils/progress.js';

const scenarios = JSON.parse(readFileSync(new URL('../src/data/scenarios.json', import.meta.url)));
const course = buildCourse(scenarios);
const lessons = allLessons(course);

test('every scenario is in exactly one lesson', () => {
  const ids = lessons.flatMap((l) => l.scenarioIds);
  assert.equal(ids.length, scenarios.length);
  assert.equal(new Set(ids).size, scenarios.length);
  const known = new Set(scenarios.map((s) => s.id));
  ids.forEach((id) => assert.ok(known.has(id), id));
});

test('lessons are short and mix scams with genuine messages', () => {
  const byId = new Map(scenarios.map((s) => [s.id, s]));
  lessons.forEach((l) => {
    assert.ok(l.scenarioIds.length >= 3 && l.scenarioIds.length <= 5, `${l.id} has ${l.scenarioIds.length}`);
    const kinds = new Set(l.scenarioIds.map((id) => byId.get(id).isScam));
    assert.equal(kinds.size, 2, `${l.id} needs both kinds`);
  });
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
});

test('a lesson only contains its own channel and later lessons are harder', () => {
  const rank = { Easy: 0, Medium: 1, Hard: 2 };
  const byId = new Map(scenarios.map((s) => [s.id, s]));
  course.forEach((unit) => {
    const avg = unit.lessons.map(
      (l) => l.scenarioIds.reduce((n, id) => n + rank[byId.get(id).difficulty], 0) / l.scenarioIds.length
    );
    for (let i = 1; i < avg.length; i += 1) assert.ok(avg[i] >= avg[i - 1], `${unit.id} gets easier`);
  });
  assert.equal(findLesson(course, 'nope'), null);
});

test('stars follow the rules', () => {
  assert.equal(starsFor(5, 5), 3);
  assert.equal(starsFor(4, 5), 2);
  assert.equal(starsFor(3, 5), 1);
  assert.equal(starsFor(2, 5), 0);
  assert.equal(starsFor(3, 4), 2);
  assert.equal(starsFor(2, 3), 2);
  assert.equal(starsFor(1, 3), 0);
  assert.equal(starsFor(0, 0), 0);
});

test('recording a lesson keeps the best stars and pays XP', () => {
  const id = lessons[0].id;
  let r = recordLesson(emptyProgress(), id, 4, 4, '2026-01-10');
  assert.equal(r.stars, 3);
  assert.equal(r.firstPass, true);
  assert.equal(r.xpGained, 4 * 10 + 20);
  r = recordLesson(r.progress, id, 2, 4, '2026-01-10');
  assert.equal(r.progress.lessons[id].stars, 3, 'best stars are kept');
  assert.equal(r.firstPass, false);
  assert.equal(r.xpGained, 20);
  assert.equal(r.progress.lessons[id].plays, 2);
  assert.deepEqual(r.progress.days, ['2026-01-10']);
});

test('a failed lesson does not unlock the next one', () => {
  const unit = course[0];
  let p = emptyProgress();
  assert.equal(isLessonUnlocked(course, p, unit.lessons[0].id), true);
  assert.equal(isLessonUnlocked(course, p, unit.lessons[1].id), false);
  p = recordLesson(p, unit.lessons[0].id, 1, 4).progress;
  assert.equal(isLessonUnlocked(course, p, unit.lessons[1].id), false);
  p = recordLesson(p, unit.lessons[0].id, 3, 4).progress;
  assert.equal(isLessonUnlocked(course, p, unit.lessons[1].id), true);
  assert.equal(isLessonUnlocked(course, p, 'nope'), false);
});

test('next lesson suggestion moves forward, then falls back to the weakest', () => {
  let p = emptyProgress();
  assert.equal(getNextLesson(course, p).lesson.id, lessons[0].id);
  lessons.forEach((l, i) => {
    p = recordLesson(p, l.id, i % 2 === 0 ? l.scenarioIds.length : l.scenarioIds.length - 1, l.scenarioIds.length).progress;
  });
  const next = getNextLesson(course, p);
  assert.equal(next.isNew, false);
  assert.equal(p.lessons[next.lesson.id].stars, 2);
  const totals = getTotals(course, p);
  assert.equal(totals.done, lessons.length);
  assert.equal(totals.maxStars, lessons.length * 3);
});

test('streak counts days in a row and forgives a day not yet played', () => {
  assert.deepEqual(getStreak([], '2026-03-05'), { count: 0, doneToday: false });
  assert.deepEqual(getStreak(['2026-03-03', '2026-03-04', '2026-03-05'], '2026-03-05'), { count: 3, doneToday: true });
  assert.deepEqual(getStreak(['2026-03-03', '2026-03-04'], '2026-03-05'), { count: 2, doneToday: false });
  assert.deepEqual(getStreak(['2026-03-01', '2026-03-02'], '2026-03-05'), { count: 0, doneToday: false });
  // across a month and a year boundary
  assert.equal(getStreak(['2025-12-31', '2026-01-01'], '2026-01-01').count, 2);
  assert.equal(dayKey(new Date(2026, 0, 5)), '2026-01-05');
});

test('practice rounds count for the day and earn a little XP', () => {
  const r = recordPractice(emptyProgress(), 4, '2026-02-01');
  assert.equal(r.xpGained, 20);
  assert.deepEqual(r.progress.days, ['2026-02-01']);
});

test('sanitizeProgress drops unknown lessons and bad values', () => {
  const valid = new Set(['a-1']);
  const p = sanitizeProgress(
    { lessons: { 'a-1': { stars: 9, plays: 2 }, 'zzz': { stars: 1 } }, xp: -5, days: ['2026-01-01', 'x', '2026-01-01'] },
    valid
  );
  assert.deepEqual(p.lessons, { 'a-1': { stars: 3, plays: 2 } });
  assert.equal(p.xp, 0);
  assert.deepEqual(p.days, ['2026-01-01']);
  assert.deepEqual(sanitizeProgress(null, valid), emptyProgress());
});
