import { Calculator, ListChecks, MessageSquareQuote, Target } from 'lucide-react';
import { formatTaskDuration, getLevelGuide, type PlayLevel } from '@/data/playLevels';
import { cn } from '@/lib/utils';

interface LevelGuideProps {
  level: PlayLevel;
  /** Hide the score rules (used inside the level card where space is tight). */
  hideScoreRules?: boolean;
}

/**
 * Plain-language, step-by-step coaching. This is the answer to "what am I
 * supposed to do?" — every level shows its goal, numbered steps, a model
 * answer, and the exact points available.
 */
export function LevelGuide({ level, hideScoreRules = false }: LevelGuideProps) {
  const guide = getLevelGuide(level);
  const game = level.game;
  const hasSpeak = !!game.needsMic && game.speakSeconds > 0;
  const checkpointCount = game.challenges?.length ?? 4;
  const scoreRules = hasSpeak
    ? [
        { label: 'Warm-up game', points: 50, hint: 'How many warm-up answers you get right' },
        { label: 'Speaking time', points: 30, hint: `How much of the ${formatTaskDuration(game.speakSeconds)} you actually speak` },
        { label: 'Challenges covered', points: 20, hint: 'How many checklist items you tick while speaking' },
      ]
    : game.kind === 'posture_hold'
      ? [
          {
            label: 'Posture checkpoints',
            points: 100,
            hint: `Hold all ${checkpointCount} cues for 8 seconds each — about ${Math.round(100 / checkpointCount)} pts per checkpoint`,
          },
        ]
      : [{ label: 'Accuracy', points: 100, hint: 'How many answers you get right in the game' }];

  return (
    <div className="space-y-3 text-left">
      {/* Confidence goal */}
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 p-3">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          <Target className="h-3.5 w-3.5" /> Confidence goal
        </p>
        <p className="mt-1 text-sm font-semibold text-foreground/90">{guide.confidence}</p>
      </div>

      {/* Steps */}
      <div className="rounded-2xl border bg-card p-3">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          <ListChecks className="h-3.5 w-3.5" /> What you will do — step by step
        </p>
        <ol className="mt-2 space-y-1.5">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-700">
                {index + 1}
              </span>
              <span className="leading-snug text-foreground/90">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Example answer */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
          <MessageSquareQuote className="h-3.5 w-3.5" /> Example — say it like this
        </p>
        <p className="mt-1 text-sm italic leading-relaxed text-foreground/80">{guide.example}</p>
      </div>

      {/* Score rules */}
      {!hideScoreRules && (
        <div className="rounded-2xl border bg-muted/40 p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            <Calculator className="h-3.5 w-3.5" /> How your score adds up
          </p>
          <ul className="mt-2 space-y-1.5">
            {scoreRules.map((rule) => (
              <li key={rule.label} className="flex items-start justify-between gap-3 text-sm">
                <span>
                  <span className="font-semibold text-foreground/90">{rule.label}</span>
                  <span className="block text-[11px] leading-snug text-muted-foreground">{rule.hint}</span>
                </span>
                <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-xs font-bold tabular-nums text-emerald-700">
                  {rule.points} pts
                </span>
              </li>
            ))}
          </ul>
          <p className={cn('mt-2 text-[11px] leading-snug text-muted-foreground')}>
            This is a confidence workout, not an English test. You earn points for showing up,
            speaking for the full time, and covering the steps — not for being perfect.
          </p>
        </div>
      )}
    </div>
  );
}
