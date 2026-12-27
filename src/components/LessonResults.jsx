import React from 'react';
import { Star, CheckCircle2, XCircle, ChevronRight, ArrowRight, RotateCcw, Share2, Check } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import Confetti from './Confetti';
import SwapIcon from './SwapIcon';
import { pulse } from '../utils/motion';

/** End of a lesson: stars, points, what to do next, and the cases to look back at. */
export default function LessonResults({
  unitTitle,
  lessonTitle,
  outcome,
  history,
  hasNext,
  onNext,
  onRetry,
  onHome,
  onReview,
  onShare,
  shareStatus,
}) {
  const { t } = useLanguage();
  const passed = outcome.stars >= 1;
  return (
    <div className="animate-stage-in mx-auto max-w-2xl rounded-2xl border-2 border-line bg-white p-5 shadow-soft-3 sm:p-8">
      <div className="relative flex flex-col items-center text-center">
        <div className="flex gap-1.5" role="img" aria-label={t('learn.stars', { n: outcome.stars })}>
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`h-10 w-10 ${n <= outcome.stars ? 'fill-gold text-gold' : 'text-neutral-300'}`}
            />
          ))}
        </div>
        {outcome.stars === 3 && <Confetti count={24} className="left-1/2 top-6" />}
        <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
          {unitTitle} · {lessonTitle}
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
          {passed ? t('lesson.complete') : t('lesson.tryAgain')}
        </h2>
        <p className="mt-2 text-sm text-neutral-700">
          {t('lesson.summary', { right: outcome.correct, total: outcome.total })}
          {!passed && ` ${t('lesson.needStar')}`}
        </p>
        {outcome.xpGained > 0 && (
          <p className="mt-3 inline-flex rounded-full bg-brand-100 px-3 py-1 font-mono text-xs font-bold text-brand-800">
            {t('lesson.xp', { n: outcome.xpGained })}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        {passed && hasNext ? (
          <button
            type="button"
            onClick={onNext}
            className="brutal-btn btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 px-5 font-mono text-xs font-bold uppercase tracking-wider"
          >
            {t('lesson.continue')}
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="brutal-btn btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 px-5 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <RotateCcw className="h-4 w-4" />
            {passed ? t('lesson.replay') : t('lesson.retry')}
          </button>
        )}
        <button
          type="button"
          onClick={onHome}
          className="brutal-btn min-h-[48px] bg-white px-5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
        >
          {t('lesson.back')}
        </button>
      </div>
      <div className="mt-2.5 flex justify-center">
        <button
          type="button"
          onClick={(e) => {
            pulse(e.currentTarget);
            onShare();
          }}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 font-mono text-xs font-bold uppercase tracking-wider text-brand-800 hover:bg-brand-50"
        >
          <SwapIcon icon={shareStatus === 'copied' ? Check : Share2} className="h-4 w-4" />
          <span>{shareStatus === 'copied' ? t('results.copied') : t('results.share')}</span>
        </button>
      </div>

      <h3 className="mt-8 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
        {t('lesson.cases')}
      </h3>
      <ul className="mt-2 divide-y divide-line rounded-2xl border-2 border-line">
        {history.map((item) => (
          <li key={item.scenarioId}>
            <button
              type="button"
              onClick={(e) => onReview(item, e.currentTarget)}
              className="flex min-h-[56px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-parchment"
            >
              {item.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-600" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-alert" />
              )}
              <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{item.category}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-neutral-500" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
