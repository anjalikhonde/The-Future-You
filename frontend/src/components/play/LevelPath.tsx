import { motion } from 'framer-motion';
import {
  Lock,
  Play,
  Star,
  Wind,
  Sparkles,
  MessageCircle,
  CheckCircle2,
  MessageSquare,
  Eye,
  AudioLines,
  ListOrdered,
  Headphones,
  Ban,
  Eraser,
  Timer,
  BookOpen,
  Smile,
  Shield,
  Zap,
  Target,
  Crown,
  type LucideIcon,
} from 'lucide-react';

import {
  PLAY_LEVELS,
  getLevelStatus,
  getLevelGuide,
  type PlayLevel,
  formatTaskDuration,
} from '@/data/playLevels';
import { usePlay } from '@/contexts/PlayContext';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { analytics } from '@/lib/analytics';

interface LevelPathProps {
  onSelectLevel: (level: PlayLevel) => void;
}

// Convert a polyline of points into a smooth cubic-bezier path (Catmull-Rom),
// so the S-curve has no sharp corners.
function smoothPathD(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const pPrev = points[i - 1] ?? p0;
    const pNext = points[i + 2] ?? p1;
    const c1x = p0.x + (p1.x - pPrev.x) / 6;
    const c1y = p0.y + (p1.y - pPrev.y) / 6;
    const c2x = p1.x - (pNext.x - p0.x) / 6;
    const c2y = p1.y - (pNext.y - p0.y) / 6;
    d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p1.x} ${p1.y}`;
  }
  return d;
}

const LEVEL_ICONS: Record<string, LucideIcon> = {
  'level-calm-grounded': Wind,
  'level-build-confidence': Sparkles,
  'level-1': MessageCircle,
  'level-2': CheckCircle2,
  'level-3': MessageSquare,
  'level-4': Eye,
  'level-5': AudioLines,
  'level-6': ListOrdered,
  'level-7': Headphones,
  'level-8': Ban,
  'level-clean-speech': Eraser,
  'level-steady-pace': Timer,
  'level-9': BookOpen,
  'level-10': Smile,
  'level-11': Shield,
  'level-12': Zap,
  'level-pitch-command': Target,
  'level-full-command': Crown,
};

function iconFor(level: PlayLevel): LucideIcon {
  return LEVEL_ICONS[level.id] ?? Star;
}

export function LevelPath({ onSelectLevel }: LevelPathProps) {
  const { progress } = usePlay();
  const { toast } = useToast();

  const handleClick = (level: PlayLevel, status: string) => {
    if (status === 'locked') {
      toast({
        title: 'Level locked',
        description: `Clear the previous level with ${level.unlockAfterScore}+ to unlock this one.`,
      });
      analytics.track('play_level_locked', { level: level.level, title: level.title });
      return;
    }
    onSelectLevel(level);
  };

  // Winding S-shaped path: zigzag of round level nodes.
  // x spreads evenly across the levels; y alternates between 20% and 80%.
  const nodePoints = Array.from({ length: PLAY_LEVELS.length }, (_, i) => ({
    x: (i / (PLAY_LEVELS.length - 1)) * 100,
    y: i % 2 === 0 ? 20 : 80,
  }));
  const pathD = smoothPathD(nodePoints);

  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute inset-0 w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 2"
          className="text-muted-foreground/50"
        />
        {nodePoints.map((point, i) => {
          const level = PLAY_LEVELS[i];
          const isCompleted = getLevelStatus(level, progress) === 'completed';
          return (
            <circle
              key={i}
              cx={point.x}
              cy={point.y}
              r={isCompleted ? 1.5 : 1.1}
              fill={isCompleted ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeDasharray={isCompleted ? undefined : '2 1.5'}
              className={cn('text-emerald-600', !isCompleted && 'text-muted-foreground/60')}
            >
              <title>{`Level ${level.level}${isCompleted ? ' (completed)' : ''}`}</title>
            </circle>
          );
        })}
      </svg>
      <div className="relative z-10 space-y-4">
        {PLAY_LEVELS.map((level, index) => {
          const status = getLevelStatus(level, progress);
          const record = progress.levels?.[level.id];
          const stars = record?.stars ?? 0;
          const isLocked = status === 'locked';
          const isCompleted = status === 'completed';
          const isCurrent = status === 'current';
          const isBoss = level.level === 18;
          const guide = getLevelGuide(level);
          const Icon = iconFor(level);

          return (
            <motion.button
              key={level.id}
              onClick={() => handleClick(level, status)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03, duration: 0.28 }}
              className={cn(
                'group w-full overflow-hidden rounded-2xl border text-left transition-all duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isLocked && 'cursor-not-allowed border-border bg-white opacity-70 dark:bg-card',
                isCompleted && 'border-border bg-white shadow-sm hover:shadow-md dark:bg-card',
                isCurrent && 'border-emerald-700/30 bg-white shadow-sm hover:shadow-md dark:border-emerald-600/40 dark:bg-card',
                isBoss && isCurrent && 'border-amber-700/30 bg-white shadow-sm hover:shadow-md dark:border-amber-600/40 dark:bg-card'
              )}
            >
              <div className="flex items-stretch">
                {/* Thumbnail */}
                <div
                  className={cn(
                    'relative flex w-28 shrink-0 flex-col items-center justify-center border-r p-4 sm:w-40',
                    isLocked
                      ? 'border-border bg-muted/50 text-muted-foreground'
                      : 'border-border bg-muted/40 text-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />

                  <div className="mt-3 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      Level
                    </p>
                    <p className="mt-0.5 text-2xl font-semibold leading-none text-foreground">
                      {String(level.level).padStart(2, '0')}
                    </p>
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                          {level.category}
                        </span>
                        {isCurrent && !isLocked && (
                          <span className="inline-flex items-center rounded-full border border-emerald-700/30 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
                            Next mission
                          </span>
                        )}
                        {isBoss && (
                          <span className="inline-flex items-center rounded-full border border-amber-700/30 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                            Boss level
                          </span>
                        )}
                        {isCompleted && (
                          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">Cleared</span>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-base font-semibold leading-snug text-foreground sm:text-lg">
                        {level.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{level.tagline}</p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-foreground">+{level.xpReward} XP</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{formatTaskDuration(level.task.durationSec)}</p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{guide.confidence}</p>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
                    <div className="flex items-center gap-1">
                      {isCompleted ? (
                        <>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={cn(
                                'h-4 w-4',
                                s <= stars ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted-foreground/30'
                              )}
                            />
                          ))}
                          <span className="ml-2 text-[11px] text-muted-foreground">Best {record?.bestScore ?? 0}</span>
                        </>
                      ) : isLocked ? (
                        <span className="text-[11px] text-muted-foreground">Score {level.unlockAfterScore}+ to unlock</span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Ready when you are</span>
                      )}
                    </div>

                    <div
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                        isLocked && 'bg-muted text-muted-foreground',
                        isCompleted && 'bg-secondary text-foreground group-hover:bg-accent',
                        isCurrent && !isBoss && 'bg-primary text-primary-foreground',
                        isBoss && isCurrent && 'bg-amber-700 text-white'
                      )}
                    >
                      {isLocked ? (
                        <>
                          <Lock className="h-3.5 w-3.5" /> Locked
                        </>
                      ) : isCompleted ? (
                        <>
                          <Play className="h-3.5 w-3.5" /> Play again
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" /> Start level
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
