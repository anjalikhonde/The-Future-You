import { useEffect, useState } from 'react';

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

// Layout constants from the design spec.
const GAP = 220;
const DEFAULT_NODE_XS = [90, 250];
const DEFAULT_PATH_WIDTH = 340;
const NODE_RADIUS = 44;
const BASE_SEGMENT_WIDTH = 22;
const TOP_SEGMENT_WIDTH = 5;
const CARD_HEIGHT = 120;

// Convert two node points into the cubic-bezier path data.
function segmentPathD(a: { x: number; y: number }, b: { x: number; y: number }): string {
  return `M ${a.x} ${a.y} C ${a.x} ${a.y + 120}, ${b.x} ${b.y - 120}, ${b.x} ${b.y}`;
}

// Track the viewport width so the path geometry can adapt below 700px.
function useViewportWidth() {
  const [width, setWidth] = useState(() => (typeof window === 'undefined' ? 1024 : window.innerWidth));
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return width;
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

  // Winding S-shaped path: node x alternates left/right, y runs top to bottom.
  const viewportWidth = useViewportWidth();
  const isMobile = viewportWidth < 700;
  const nodeXS = isMobile ? [40, 100] : DEFAULT_NODE_XS;
  const pathWidth = isMobile ? 140 : DEFAULT_PATH_WIDTH;
  const nodePoints = Array.from({ length: PLAY_LEVELS.length }, (_, i) => ({
    x: nodeXS[i % nodeXS.length],
    y: 110 + i * GAP,
  }));
  const totalHeight = PLAY_LEVELS.length * GAP;
  const segmentPaths = Array.from({ length: nodePoints.length - 1 }, (_, i) => ({
    i,
    d: segmentPathD(nodePoints[i], nodePoints[i + 1]),
  }));

  return (
    <div className="relative" style={{ height: totalHeight }}>
      {/* Path area */}
      <div
        className="absolute left-0 top-0"
        style={{ width: pathWidth, height: totalHeight }}
      >
        <svg
          className="h-full w-full"
          viewBox={`0 0 ${pathWidth} ${totalHeight}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {segmentPaths.map(({ i, d }) => {
            const status = getLevelStatus(PLAY_LEVELS[i], progress).status;
            const isCompleted = status === 'completed';
            return (
              <g key={i}>
                <path
                  d={d}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={BASE_SEGMENT_WIDTH}
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={isCompleted ? '#0F7D63' : '#9DBDD0'}
                  strokeWidth={TOP_SEGMENT_WIDTH}
                  strokeDasharray={isCompleted ? undefined : '4 14'}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
          {nodePoints.map((point, i) => {
            const level = PLAY_LEVELS[i];
            const status = getLevelStatus(level, progress).status;
            const isLocked = status === 'locked';
            const nodeFill = isLocked ? '#FFFFFF' : '#0F7D63';
            const nodeStroke = isLocked ? '#9DBDD0' : '#B5DDCE';
            const nodeStrokeWidth = isLocked ? 5 : 16;
            return (
              <g key={i}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={NODE_RADIUS}
                  fill={nodeFill}
                  stroke={nodeStroke}
                  strokeWidth={nodeStrokeWidth}
                >
                  <title>{`Level ${level.level}${status === 'completed' ? ' (completed)' : ''}`}</title>
                </circle>
                <text
                  x={point.x}
                  y={point.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isLocked ? '#9DBDD0' : '#FFFFFF'}
                  fontSize={24}
                >
                  {level.level}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Level cards, each centred on its node */}
      {PLAY_LEVELS.map((level, index) => {
        const levelProgress = getLevelStatus(level, progress);
        const status = levelProgress.status;
        const record = progress.levels?.[level.id];
        const stars = record?.stars ?? 0;
        const isLocked = status === 'locked';
        const isCompleted = status === 'completed';
        const isCurrent = status === 'available';
        const isBoss = level.level === 18;
        const guide = getLevelGuide(level);
        const Icon = iconFor(level);
        const top = nodePoints[index].y - CARD_HEIGHT / 2;

        return (
          <div
            key={level.id}
            className="absolute"
            style={{ left: pathWidth, top, width: `calc(100% - ${pathWidth}px)`, height: CARD_HEIGHT }}
          >
            <motion.button
              onClick={() => handleClick(level, status)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03, duration: 0.28 }}
              className={cn(
                'group h-full w-full overflow-hidden rounded-2xl border text-left transition-all duration-200',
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
          </div>
        );
      })}
    </div>
  );
}
