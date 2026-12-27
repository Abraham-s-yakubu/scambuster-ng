// Learning progress kept on this device only (localStorage, see App).
// All functions are pure so they can be unit tested.
import { allLessons } from './course.js';

const DAYS_KEPT = 120;
export const XP_PER_CORRECT = 10;
export const XP_FIRST_PASS = 20;
export const XP_PER_PRACTICE_CORRECT = 5;

export function emptyProgress() {
  return { lessons: {}, xp: 0, days: [] };
}

/** Local calendar day as YYYY-MM-DD (the day the player experiences). */
export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDay(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

/** 3 stars: all right. 2: one wrong. 1: at least half right. 0: try again. */
export function starsFor(correct, total) {
  if (total <= 0) return 0;
  const wrong = total - correct;
  if (wrong === 0) return 3;
  if (wrong <= 1) return 2;
  return correct / total >= 0.5 ? 1 : 0;
}

export function sanitizeProgress(raw, validLessonIds) {
  const base = emptyProgress();
  if (!raw || typeof raw !== 'object') return base;
  const lessons = {};
  if (raw.lessons && typeof raw.lessons === 'object') {
    Object.entries(raw.lessons).forEach(([id, v]) => {
      if (!validLessonIds.has(id) || !v || typeof v !== 'object') return;
      const stars = Math.min(3, Math.max(0, Math.floor(Number(v.stars) || 0)));
      lessons[id] = { stars, plays: Math.max(0, Math.floor(Number(v.plays) || 0)) };
    });
  }
  const days = Array.isArray(raw.days)
    ? raw.days.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
    : [];
  return {
    lessons,
    xp: Math.max(0, Math.floor(Number(raw.xp) || 0)),
    days: [...new Set(days)].sort().slice(-DAYS_KEPT),
  };
}

function withDay(days, today) {
  return days.includes(today) ? days : [...days, today].sort().slice(-DAYS_KEPT);
}

/** Saves the result of a lesson. Best stars are kept; replays still earn XP. */
export function recordLesson(progress, lessonId, correct, total, today = dayKey()) {
  const stars = starsFor(correct, total);
  const before = progress.lessons[lessonId];
  const firstPass = stars >= 1 && !(before && before.stars >= 1);
  const xpGained = correct * XP_PER_CORRECT + (firstPass ? XP_FIRST_PASS : 0);
  const next = {
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        stars: Math.max(stars, before?.stars || 0),
        plays: (before?.plays || 0) + 1,
      },
    },
    xp: progress.xp + xpGained,
    days: withDay(progress.days, today),
  };
  return { progress: next, stars, xpGained, firstPass };
}

/** A free-practice round also counts for the day and earns a little XP. */
export function recordPractice(progress, correct, today = dayKey()) {
  const xpGained = correct * XP_PER_PRACTICE_CORRECT;
  return {
    progress: { ...progress, xp: progress.xp + xpGained, days: withDay(progress.days, today) },
    xpGained,
  };
}

/**
 * Days in a row with some practice. Today not being done yet does not break
 * the streak: it only ends once a whole day has been missed.
 */
export function getStreak(days, today = dayKey()) {
  const set = new Set(days);
  const doneToday = set.has(today);
  let cursor = doneToday ? today : shiftDay(today, -1);
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return { count, doneToday };
}

/** The first lesson of each unit is open; the others open once the one before has a star. */
export function isLessonUnlocked(course, progress, lessonId) {
  for (const unit of course) {
    const idx = unit.lessons.findIndex((l) => l.id === lessonId);
    if (idx === -1) continue;
    if (idx === 0) return true;
    return (progress.lessons[unit.lessons[idx - 1].id]?.stars || 0) >= 1;
  }
  return false;
}

/** The lesson to suggest next: the first open one without a star, else the weakest one. */
export function getNextLesson(course, progress) {
  const lessons = allLessons(course);
  const open = lessons.filter((l) => isLessonUnlocked(course, progress, l.id));
  const fresh = open.find((l) => !(progress.lessons[l.id]?.stars >= 1));
  if (fresh) return { lesson: fresh, isNew: true };
  const weakest = [...open].sort(
    (a, b) => (progress.lessons[a.id]?.stars || 0) - (progress.lessons[b.id]?.stars || 0)
  )[0];
  return weakest ? { lesson: weakest, isNew: false } : null;
}

export function getTotals(course, progress) {
  const lessons = allLessons(course);
  const done = lessons.filter((l) => (progress.lessons[l.id]?.stars || 0) >= 1).length;
  const stars = lessons.reduce((sum, l) => sum + (progress.lessons[l.id]?.stars || 0), 0);
  return { done, total: lessons.length, stars, maxStars: lessons.length * 3 };
}
