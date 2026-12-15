import { useState } from 'react';

import { motion } from 'framer-motion';

import { Lock, Play, Star, Zap, Bot } from 'lucide-react';

import {

  PLAY_LEVELS,

  LEVEL_QUICK_QUIZZES,

  getLevelStatus,

  getGameCameraLabel,

  getGameKindLabel,

  getLevelGuide,

  type PlayLevel,

  type QuickQuiz,

  formatTaskDuration,

} from '@/data/playLevels';

import { usePlay } from '@/contexts/PlayContext';

import { cn } from '@/lib/utils';

import { useToast } from '@/hooks/use-toast';

import { analytics } from '@/lib/analytics';



interface LevelPathProps {

  onSelectLevel: (level: PlayLevel) => void;

}



/** Use the level's own category so the badge never contradicts the content. */

const difficultyLabel = (level: PlayLevel) => level.category.split('·')[0].trim();



interface QuickQuizCardProps {

  quiz: QuickQuiz;

}



/** Small self-check question shown on a level card. */

function QuickQuizCard({ quiz }: QuickQuizCardProps) {

  const [selected, setSelected] = useState<number | null>(null);



  return (

    <div className="mt-3 rounded-2xl border border-emerald-100 bg-white/80 p-3 dark:border-emerald-800/30 dark:bg-emerald-950/20">

      <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">

        Quick question

      </p>

      <p className="mt-1 text-xs font-semibold text-foreground">{quiz.question}</p>

      <div className="mt-2 space-y-1.5">

        {quiz.options.map((opt, i) => (

          <button

            key={i}

            type="button"

            onClick={() => setSelected(i)}

            className={cn(

              'w-full rounded-xl border px-3 py-1.5 text-left text-xs transition-colors',

              selected === null

                ? 'border-border bg-muted/40 hover:border-emerald-300'

                : selected === i

                  ? 'border-emerald-500/50 bg-emerald-500/10'

                  : 'border-border/60 opacity-60'

            )}

          >

            {opt}

          </button>

        ))}

      </div>

      {selected !== null && (

        <div className={cn('mt-2 rounded-xl border p-2 text-xs', selected === quiz.answerIndex ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-amber-200/70 bg-amber-50/60')}>

          <p className="font-semibold">{selected === quiz.answerIndex ? 'Correct.' : 'Not quite.'}</p>

          <p className="mt-1 text-muted-foreground">{quiz.explain}</p>

        </div>

      )}

    </div>

  );

}



export function LevelPath({ onSelectLevel }: LevelPathProps) {

  const { progress } = usePlay();

  const { toast } = useToast();



  const handleSelect = (level: PlayLevel) => {

    const status = getLevelStatus(level, progress);

    if (status.status === 'locked') {

      toast({

        title: 'Level Locked',

        description: `Clear Level ${level.level - 1} to unlock "${level.title}".`,

        variant: 'destructive',

      });

      return;

    }

    onSelectLevel(level);

    analytics.trackPlayStarted(level.id, level.level).catch(() => {});

  };



  return (

    // Horizontal card grid: several levels per row, no vertical path or node rail.

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

      {PLAY_LEVELS.map((level, index) => {

        const status = getLevelStatus(level, progress);

        const isDone = status.status === 'completed';

        const isCurrent = status.status === 'available';

        const isLocked = status.status === 'locked';



        return (

          <motion.div

            key={level.id}

            initial={{ opacity: 0, y: 12 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ delay: 0.06 * index, duration: 0.35 }}

            className={cn(

              'relative overflow-hidden rounded-3xl border p-5 transition-all duration-300',

              isLocked

                ? 'bg-slate-50/80 border-slate-200/80 opacity-75 dark:bg-muted/30 dark:border-border/60'

                : isDone

                  ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200/80 shadow-sm dark:from-emerald-950/20 dark:to-card'

                  : 'bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/50 border-emerald-200/70 shadow-md shadow-emerald-100/50 hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-300 dark:from-card dark:via-emerald-950/10 dark:to-card dark:border-emerald-800/40'

            )}

          >

            {!isLocked && !isDone && (

              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-green-300" />

            )}

            <div className="flex items-start justify-between gap-3">

              <div className="min-w-0">

                <div className="min-w-0">

                  <div className="flex items-center gap-2 flex-wrap">

                    <h3 className="font-bold text-lg leading-tight">Level {level.level}</h3>

                    {isCurrent && <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-500 text-white">Next mission</span>}

                    <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-primary/10 text-primary">{difficultyLabel(level)}</span>

                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full"><Zap className="h-3 w-3" /> +{level.xpReward} XP</span>

                  </div>

                  <p className="text-sm font-semibold text-foreground/85 mt-1.5">

                    {level.title} <span className="text-muted-foreground font-medium">· {level.tagline}</span>

                  </p>

                </div>

              </div>



              {isLocked ? (

                <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground px-3 py-1.5">

                  <Lock className="h-3.5 w-3.5" /> LOCKED

                </div>

              ) : (

                <button

                  type="button"

                  onClick={() => handleSelect(level)}

                  className={cn(

                    'inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition-all shrink-0',

                    isDone

                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300'

                      : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/20'

                  )}

                >

                  <Play className="h-3.5 w-3.5" />

                  {isDone ? 'Play again' : 'Start level'}

                </button>

              )}

            </div>



            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{level.prompt}</p>



            <div className="mt-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-3 dark:border-amber-800/30 dark:bg-amber-950/10">

              <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">

                Confidence goal

              </p>

              <p className="mt-1 text-xs font-semibold text-foreground/85">{getLevelGuide(level).confidence}</p>

              <p className="mt-1 text-[11px] text-muted-foreground">

                <span className="font-bold text-emerald-700">Step 1:</span> {getLevelGuide(level).steps[0]}

              </p>

              <p className="mt-0.5 text-[10px] text-muted-foreground">

                Open the level and Mochi walks you through every step.

              </p>

            </div>



            {LEVEL_QUICK_QUIZZES[level.id] && <QuickQuizCard key={level.id} quiz={LEVEL_QUICK_QUIZZES[level.id]} />}



            {level.game && (

              <div className="mt-3 flex items-start gap-3 rounded-2xl bg-white/80 border border-emerald-100 p-3.5 dark:bg-emerald-950/20 dark:border-emerald-800/30">

                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0 dark:bg-emerald-900/50 dark:text-emerald-300">

                  <Bot className="h-4 w-4" />

                </div>

                <div className="min-w-0">

                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">

                    {getGameKindLabel(level.game.kind)}: {level.game.label}

                  </p>

                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{level.game.summary}</p>

                  <p className="text-[11px] font-semibold text-emerald-700/80 mt-1.5 dark:text-emerald-400/90">

                    {getGameCameraLabel(level.game)}

                    {level.game.needsMic && ` · ~${formatTaskDuration(level.game.speakSeconds)} voice`}

                  </p>

                </div>

              </div>

            )}



            <div className="mt-3 flex flex-wrap items-center gap-2">

              <span className="text-xs font-semibold text-muted-foreground">Focus:</span>

              {level.focusMetrics.map((m) => (

                <span

                  key={m}

                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent capitalize"

                >

                  {m}

                </span>

              ))}

            </div>



            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">

              <span>

                Best score:{' '}

                <strong className="text-foreground">{status.bestScore > 0 ? status.bestScore : level.unlockAfterScore}+</strong>

              </span>

              <div className="flex items-center gap-1.5">

                {isDone ? (

                  <div className="flex items-center gap-1">

                    {[1, 2, 3].map((starNum) => (

                      <Star

                        key={starNum}

                        className={cn(

                          'h-3.5 w-3.5',

                          starNum <= status.stars ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30 fill-none'

                        )}

                      />

                    ))}

                    <span className="text-xs font-semibold text-emerald-600 ml-1">Cleared</span>

                  </div>

                ) : (

                  <span>Clear at {level.unlockAfterScore}+</span>

                )}

              </div>

            </div>
          </motion.div>
        );
      })}
    </div>

  );

}
