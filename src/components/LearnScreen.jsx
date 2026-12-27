import React from 'react';
import { Check, Lock, Star, ArrowRight, Shuffle, Layers, RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { pulse } from '../utils/motion';
import { isLessonUnlocked } from '../utils/progress';
import { DEFAULT_ROUND_SIZE, MARATHON_ROUND_SIZE } from '../utils/deck';

function Stars({ count, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${n <= count ? 'fill-gold text-gold' : 'text-neutral-300'}`}
        />
      ))}
    </span>
  );
}

/** The Learn home: the next lesson, the five units with their lessons, and free practice. */
export default function LearnScreen({
  course,
  progress,
  streak,
  nextLesson,
  reviewCount,
  archiveSize,
  onStartLesson,
  onStartPractice,
  challenge,
  onTakeChallenge,
  onDismissChallenge,
}) {
  const { t } = useLanguage();
  const lessonById = new Map(course.flatMap((u) => u.lessons.map((l) => [l.id, { l, u }])));
  const next = nextLesson ? lessonById.get(nextLesson.lesson.id) : null;

  const goal = streak.doneToday
    ? t('learn.goalDone')
    : streak.count > 0
    ? t('learn.goalKeep', { n: streak.count })
    : t('learn.goalStart');

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-6">
      {challenge && (
        <section
          aria-labelledby="challenge-title"
          className="animate-stage-in rounded-2xl border-2 border-brand-300 bg-brand-50 p-4 sm:p-5"
        >
          <h2 id="challenge-title" className="font-serif text-lg font-bold text-ink">
            {t('challenge.title')}
          </h2>
          <p className="mt-1 text-sm text-neutral-700">
            {t('challenge.body', { correct: challenge.correct, total: challenge.total })}
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onTakeChallenge}
              className="brutal-btn btn-primary inline-flex min-h-[48px] items-center gap-2 px-5 font-mono text-xs font-bold uppercase tracking-wider"
            >
              {t('challenge.take')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onDismissChallenge}
              className="min-h-[48px] rounded-xl px-4 font-mono text-xs font-bold uppercase tracking-wider text-neutral-700 hover:bg-white"
            >
              {t('challenge.dismiss')}
            </button>
          </div>
        </section>
      )}

      {next && (
        <section aria-labelledby="next-up" className="animate-stage-in rounded-2xl bg-brand-600 p-5 text-white shadow-soft-4 sm:p-6">
          <p id="next-up" className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-100">
            {nextLesson.isNew ? t('learn.nextUp') : t('learn.practiceAgain')}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold leading-tight">{next.u.title}</h2>
          <p className="mt-0.5 text-sm text-brand-100">
            {next.l.title} · {t('learn.cases', { n: next.l.scenarioIds.length })}
          </p>
          <button
            type="button"
            onClick={(e) => {
              pulse(e.currentTarget);
              onStartLesson(next.l);
            }}
            className="brutal-btn mt-4 inline-flex min-h-[48px] items-center gap-2 bg-white px-5 font-mono text-xs font-bold uppercase tracking-wider text-brand-800"
          >
            {t('learn.start')}
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-4 text-xs leading-relaxed text-brand-100">{goal}</p>
        </section>
      )}

      {course.map((unit) => {
        const done = unit.lessons.filter((l) => (progress.lessons[l.id]?.stars || 0) >= 1).length;
        return (
          <section key={unit.id} aria-labelledby={`unit-${unit.id}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`unit-${unit.id}`} className="font-serif text-xl font-bold text-ink">
                {unit.title}
              </h2>
              <span className="shrink-0 font-mono text-[11px] font-bold uppercase text-neutral-600">
                {t('learn.unitDone', { done, total: unit.lessons.length })}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-neutral-600">{unit.blurb}</p>

            <ol className="mt-3 space-y-2.5">
              {unit.lessons.map((lesson, idx) => {
                const stars = progress.lessons[lesson.id]?.stars || 0;
                const unlocked = isLessonUnlocked(course, progress, lesson.id);
                const passed = stars >= 1;
                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onStartLesson(lesson)}
                      aria-label={`${unit.title}, ${lesson.title}. ${
                        !unlocked
                          ? t('learn.locked')
                          : stars > 0
                          ? t('learn.stars', { n: stars })
                          : t('learn.noStars')
                      }`}
                      className={`flex min-h-[64px] w-full items-center gap-3.5 rounded-2xl border-2 px-3.5 py-3 text-left transition-[transform,background-color] duration-150 ${
                        unlocked
                          ? 'border-line bg-white shadow-soft-2 hover:bg-brand-50 active:scale-[0.99]'
                          : 'cursor-not-allowed border-line/60 bg-parchment text-neutral-500'
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold ${
                          passed
                            ? 'bg-brand-600 text-white'
                            : unlocked
                            ? 'bg-brand-100 text-brand-800'
                            : 'bg-neutral-200 text-neutral-500'
                        }`}
                      >
                        {passed ? <Check className="h-5 w-5" /> : unlocked ? idx + 1 : <Lock className="h-4 w-4" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm font-bold ${unlocked ? 'text-ink' : ''}`}>
                          {lesson.title}
                        </span>
                        <span className="block text-xs text-neutral-600">
                          {t('learn.cases', { n: lesson.scenarioIds.length })}
                        </span>
                      </span>
                      {unlocked && <Stars count={stars} />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section aria-labelledby="free-practice">
        <h2 id="free-practice" className="font-serif text-xl font-bold text-ink">
          {t('learn.practice')}
        </h2>
        <p className="mt-0.5 text-sm text-neutral-600">{t('learn.practiceHint')}</p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {[
            {
              id: 'mix',
              Icon: Shuffle,
              title: t('learn.mix'),
              hint: t('learn.mixHint', { n: DEFAULT_ROUND_SIZE }),
              run: () => onStartPractice({ mode: 'all' }),
            },
            {
              id: 'marathon',
              Icon: Layers,
              title: t('learn.marathon'),
              hint: t('learn.marathonHint', { n: Math.min(MARATHON_ROUND_SIZE, archiveSize) }),
              run: () => onStartPractice({ mode: 'all', count: MARATHON_ROUND_SIZE }),
            },
            ...(reviewCount > 0
              ? [
                  {
                    id: 'review',
                    Icon: RotateCcw,
                    title: t('learn.review'),
                    hint: t('learn.reviewHint', { n: reviewCount }),
                    run: () => onStartPractice({ mode: 'review' }),
                  },
                ]
              : []),
          ].map(({ id, Icon, title, hint, run }) => (
            <button
              key={id}
              type="button"
              onClick={run}
              className="flex min-h-[64px] items-center gap-3.5 rounded-2xl border-2 border-line bg-white px-3.5 py-3 text-left shadow-soft-2 transition-[transform,background-color] duration-150 hover:bg-brand-50 active:scale-[0.99]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-ink">{title}</span>
                <span className="block text-xs text-neutral-600">{hint}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
