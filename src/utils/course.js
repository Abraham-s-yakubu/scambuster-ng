// The Learn path: scenarios grouped into units (one per channel) and short
// lessons. The grouping is computed from the scenario data, so adding a
// scenario never needs a manual edit: it lands in the right unit and lesson.

export const UNIT_DEFS = [
  { id: 'whatsapp', title: 'WhatsApp', blurb: 'Chats, jobs, money offers and voting links.', platforms: ['WhatsApp'], lessonCount: 3 },
  { id: 'sms', title: 'Text messages', blurb: 'Bank, telecom, delivery and fine notices.', platforms: ['SMS'], lessonCount: 3 },
  { id: 'email', title: 'Email', blurb: 'Jobs, salary, vendors and receipts.', platforms: ['Email'], lessonCount: 3 },
  { id: 'web', title: 'Websites', blurb: 'Portals, payment pages and link addresses.', platforms: ['Web Portal'], lessonCount: 2 },
  { id: 'voice', title: 'Phone calls', blurb: 'Banks, customs, delivery and family calls.', platforms: ['Voice Call'], lessonCount: 2 },
];

const LESSON_TITLES = {
  1: ['Getting started'],
  2: ['Getting started', 'Tricky cases'],
  3: ['Getting started', 'Look closer', 'Tricky cases'],
};

const RANK = { Easy: 0, Medium: 1, Hard: 2 };

function byDifficulty(a, b) {
  const d = (RANK[a.difficulty] ?? 1) - (RANK[b.difficulty] ?? 1);
  return d !== 0 ? d : String(a.id).localeCompare(String(b.id));
}

function slice(list, i, n) {
  return list.slice(Math.floor((i * list.length) / n), Math.floor(((i + 1) * list.length) / n));
}

/**
 * Builds the course from the scenario list.
 * Each lesson takes the same slice of the scams and of the genuine messages
 * (both sorted easy to hard), so every lesson mixes both kinds and the path
 * gets harder as it goes.
 */
export function buildCourse(scenarios) {
  return UNIT_DEFS.map((def) => {
    const pool = scenarios.filter((s) => def.platforms.includes(s.platform));
    const scams = pool.filter((s) => s.isScam).sort(byDifficulty);
    const legit = pool.filter((s) => !s.isScam).sort(byDifficulty);
    const n = Math.max(1, Math.min(def.lessonCount, scams.length, legit.length));
    const titles = LESSON_TITLES[Math.min(n, 3)];
    const lessons = Array.from({ length: n }, (_, i) => {
      const items = [...slice(scams, i, n), ...slice(legit, i, n)].sort(byDifficulty);
      return {
        id: `${def.id}-${i + 1}`,
        unitId: def.id,
        title: titles[i],
        scenarioIds: items.map((s) => s.id),
      };
    });
    return { id: def.id, title: def.title, blurb: def.blurb, lessons };
  }).filter((unit) => unit.lessons.length > 0);
}

export function allLessons(course) {
  return course.flatMap((unit) => unit.lessons);
}

export function findLesson(course, lessonId) {
  return allLessons(course).find((l) => l.id === lessonId) || null;
}
