// Spaced repetition for scenarios a player got wrong.
//
// A simple Leitner scheme measured in *rounds*, not days, because a round is
// the natural unit here. A scenario enters the system when it is answered
// wrongly. Each later correct answer moves it up a box and pushes its next
// appearance further away; a wrong answer sends it back to box 0.
//
//   box 0 -> due 1 round later, box 1 -> 2 rounds, box 2 -> 4 rounds,
//   box 3 -> 8 rounds, one more correct answer and it is mastered (removed).
//
// All functions are pure: they take a state object and return a new one.

export const INTERVALS = [1, 2, 4, 8];
export const MAX_DUE_SHARE = 0.5; // at most half of a round is revisits

export function emptyState() {
  return { round: 0, items: {} };
}

/** Called when a new round starts. */
export function startRound(state) {
  return { ...state, round: state.round + 1 };
}

/** Records one answered scenario. Scenarios never missed are not tracked. */
export function recordResult(state, id, isCorrect) {
  const current = state.items[id];

  if (!isCorrect) {
    return {
      ...state,
      items: {
        ...state.items,
        [id]: {
          box: 0,
          due: state.round + INTERVALS[0],
          misses: (current?.misses || 0) + 1,
        },
      },
    };
  }

  if (!current) return state; // answered right and never missed: nothing to track

  const nextBox = current.box + 1;
  if (nextBox >= INTERVALS.length) {
    const { [id]: _mastered, ...rest } = state.items;
    return { ...state, items: rest };
  }
  return {
    ...state,
    items: {
      ...state.items,
      [id]: { ...current, box: nextBox, due: state.round + INTERVALS[nextBox] },
    },
  };
}

/** Ids that should come back in the round that is about to start. */
export function getDueIds(state, upcomingRound = state.round + 1) {
  return Object.entries(state.items)
    .filter(([, item]) => item.due <= upcomingRound)
    .sort((a, b) => a[1].due - b[1].due || b[1].misses - a[1].misses)
    .map(([id]) => id);
}

/** Every scenario still being revisited, due or not. */
export function getReviewIds(state) {
  return Object.keys(state.items);
}

/** Drops ids that no longer exist (e.g. a scenario was removed) and bad data. */
export function sanitizeState(raw, validIds) {
  const state = emptyState();
  if (!raw || typeof raw !== 'object') return state;
  if (Number.isInteger(raw.round) && raw.round >= 0) state.round = raw.round;
  if (raw.items && typeof raw.items === 'object') {
    Object.entries(raw.items).forEach(([id, item]) => {
      if (
        validIds.has(id) &&
        item &&
        Number.isInteger(item.box) &&
        item.box >= 0 &&
        item.box < INTERVALS.length &&
        Number.isInteger(item.due) &&
        Number.isInteger(item.misses)
      ) {
        state.items[id] = { box: item.box, due: item.due, misses: item.misses };
      }
    });
  }
  return state;
}
