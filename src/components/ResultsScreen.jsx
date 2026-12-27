import React from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Shuffle,
  RotateCcw,
  Layers,
  Share2,
  Check,
  BookOpen,
} from 'lucide-react';
import { DEFAULT_ROUND_SIZE, MARATHON_ROUND_SIZE } from '../utils/deck';
import { useLanguage } from '../i18n/LanguageContext';
import { useCountUp } from '../hooks/useCountUp';
import Confetti from './Confetti';
import SwapIcon from './SwapIcon';
import { pulse } from '../utils/motion';
import { compareChallenge } from '../utils/challenge';

/** End-of-round summary with the case-by-case archive and replay/share actions. */
export default function ResultsScreen({
  modeLabel,
  practiceMode,
  deckLength,
  bestScore,
  rankId,
  archiveSize,
  revisitCount = 0,
  trustScore,
  correctCount,
  xpGained = 0,
  totalSeconds,
  history,
  shareStatus,
  onReview,
  onStartRound,
  onShare,
  challenge = null,
  onOpenSafetyGuide,
  onHome,
}) {
  const { t } = useLanguage();
  const shownScore = useCountUp(trustScore);
  return (
    <div className="animate-stage-in brutal-card mx-auto max-w-2xl p-5 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-line bg-brand-300 text-ink shadow-soft-3">
          <Award className="h-7 w-7" />
        </div>
        <h2
          className="animate-stamp relative mt-4 inline-block font-serif text-2xl font-bold text-ink sm:text-3xl"
          style={{ '--stamp-rot': '-2deg' }}
        >
          {t(`rank.${rankId}`)}
          {trustScore >= 75 && <Confetti count={26} className="left-1/2 top-1/2" />}
        </h2>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          {t('results.summary', { right: correctCount, total: deckLength, wrong: deckLength - correctCount })}
          {xpGained > 0 && ` ${t('lesson.xp', { n: xpGained })}.`}
          {' '}{t('results.intro', { n: archiveSize })}
        </p>
        {challenge && (
          <p
            role="status"
            className="mt-3 max-w-md rounded-xl bg-brand-100 px-3 py-2 text-sm font-bold text-brand-900"
          >
            {t(`challenge.${compareChallenge(correctCount, challenge.correct)}`, {
              mine: correctCount,
              theirs: challenge.correct,
            })}
          </p>
        )}
        {revisitCount > 0 && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-2xl border-2 border-line bg-blush px-3 py-1 font-mono text-[11px] font-bold uppercase text-ink">
            {t(revisitCount === 1 ? 'results.revisitOne' : 'results.revisitMany', { n: revisitCount })}
          </p>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-line bg-brand-300 p-4 text-center shadow-soft-3">
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
            {t('results.trust')}
          </div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink">
            {shownScore}
            <span className="font-mono text-sm font-bold opacity-70">/100</span>
          </div>
        </div>
        <div className="rounded-2xl border-2 border-line bg-white p-4 text-center shadow-soft-3">
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
            {t('results.correct')}
          </div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink">
            {correctCount}/{deckLength}
          </div>
        </div>
        <div className="rounded-2xl border-2 border-line bg-parchment p-4 text-center shadow-soft-3">
          <div className="flex items-center justify-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
            <Clock className="h-3.5 w-3.5" /> {t('results.time')}
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-ink">
            {totalSeconds}s
          </div>
        </div>
      </div>

      <div className="mt-7 space-y-2.5">
        <div className="flex items-center justify-between border-b-2 border-line pb-2">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            {t('results.archive')}
          </h3>
          <span className="font-mono text-[11px] uppercase text-neutral-500">
            {t('results.tapRow')}
          </span>
        </div>
        {history.map((item, idx) => (
          <button
            key={item.scenarioId}
            type="button"
            onClick={(e) => onReview(item, e.currentTarget)}
            className="animate-slide-up flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-line bg-white px-4 py-3 text-left text-sm shadow-soft-2 transition hover:bg-parchment"
            style={{ animationDelay: `${Math.min(idx, 12) * 60}ms` }}
          >
            <div className="flex items-center gap-3">
              {item.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-ink" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-alert" />
              )}
              <div>
                <p className="font-serif text-base font-bold text-ink">
                  {idx + 1}. {item.category || item.platform}
                </p>
                <p className="font-mono text-[11px] text-neutral-600">
                  {item.platform} · {item.isScam ? t('results.scam') : t('results.legit')} ·{' '}
                  {item.totalRedFlags > 0
                    ? t('results.flagged', { a: item.spottedCount, b: item.totalRedFlags })
                    : t('results.noFlags')}
                  {item.falseFlagCount > 0
                    ? ` · ${t(item.falseFlagCount === 1 ? 'results.wrongOne' : 'results.wrongMany', { n: item.falseFlagCount })}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-md border border-line px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                  item.isCorrect
                    ? 'bg-brand-300 text-ink'
                    : 'bg-alert text-white'
                }`}
              >
                {item.isCorrect ? t('results.passed') : t('results.missed')} · {item.timeSpent}s
              </span>
              <ChevronRight className="h-4 w-4 text-ink" />
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => onStartRound({ mode: practiceMode })}
          className="brutal-btn inline-flex items-center gap-2 btn-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider "
        >
          <RotateCcw className="h-4 w-4" />
          {practiceMode === 'all'
            ? t('results.newMix', { n: DEFAULT_ROUND_SIZE })
            : t('results.replay', { label: modeLabel })}
        </button>

        {practiceMode !== 'all' ? (
          <button
            type="button"
            onClick={() => onStartRound({ mode: 'all' })}
            className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            <Shuffle className="h-4 w-4" />
            {t('results.randomMix', { n: DEFAULT_ROUND_SIZE })}
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onStartRound({ mode: 'all', count: MARATHON_ROUND_SIZE })
            }
            className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            <Layers className="h-4 w-4" />
            {t('results.marathon', { n: Math.min(MARATHON_ROUND_SIZE, archiveSize) })}
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            pulse(e.currentTarget);
            onShare();
          }}
          className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
        >
          <SwapIcon
            icon={shareStatus === 'copied' ? Check : shareStatus === 'failed' ? XCircle : Share2}
            className="h-4 w-4"
          />
          <span>
            {shareStatus === 'copied'
              ? t('results.copied')
              : shareStatus === 'failed'
              ? t('results.copyFailed')
              : t('results.share')}
          </span>
        </button>

        {onHome && (
          <button
            type="button"
            onClick={onHome}
            className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            {t('results.home')}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenSafetyGuide}
          className="brutal-btn inline-flex items-center gap-2 bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase text-brand-300"
        >
          <BookOpen className="h-4 w-4" />
          <span>{t('results.guide')}</span>
        </button>
      </div>
    </div>
  );
}
