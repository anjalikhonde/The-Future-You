import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, RotateCcw, ArrowRight, Flame, Wind, CameraOff, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { ChoiceItem, OrderItem, PlayLevel, QuizItem } from '@/data/playLevels';

interface StageProps {
  onFinish: (score: number) => void;
}

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

/* ------------------------------------------------------------------ */
/* 1. Swipe quiz — "Does this line follow the rule?"                   */
/* ------------------------------------------------------------------ */

function QuizStage({ items, onFinish }: StageProps & { items: QuizItem[] }) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);

  const item = items[index];
  if (!item) return null;

  const pick = (value: boolean) => {
    if (picked !== null) return;
    setPicked(value);
    if (value === item.answer) setCorrect((c) => c + 1);
  };

  const next = () => {
    if (index + 1 >= items.length) {
      onFinish(clampScore((correct / items.length) * 100));
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
        <span>Card {index + 1} of {items.length}</span>
        <span className="text-emerald-600">{correct} correct</span>
      </div>
      <Progress value={((index + (picked !== null ? 1 : 0)) / items.length) * 100} className="h-2" />

      <motion.div
        key={index}
        initial={{ opacity: 0, x: 40, rotate: 2 }}
        animate={{ opacity: 1, x: 0, rotate: 0 }}
        className="rounded-2xl border-2 border-border bg-card p-5 min-h-[110px] flex items-center justify-center text-center"
      >
        <p className="text-base font-semibold leading-relaxed">{item.text}</p>
      </motion.div>

      {picked === null ? (
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-14 border-rose-300 text-rose-600 hover:bg-rose-50 font-bold"
            onClick={() => pick(false)}
          >
            <X className="h-5 w-5 mr-1.5" /> Not quite
          </Button>
          <Button
            className="h-14 bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
            onClick={() => pick(true)}
          >
            <Check className="h-5 w-5 mr-1.5" /> Fits
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'rounded-xl p-3 text-sm border',
            picked === item.answer
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700'
              : 'bg-amber-500/10 border-amber-500/40 text-amber-700'
          )}
        >
          <p className="font-bold">{picked === item.answer ? 'Nice read! ✅' : 'Close — here is the trick 💡'}</p>
          <p className="mt-0.5">{item.explain}</p>
        </motion.div>
      )}

      <Button className="w-full" onClick={next} disabled={picked === null}>
        {index + 1 >= items.length ? 'Finish quiz' : 'Next card'}
        <ArrowRight className="h-4 w-4 ml-1.5" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Tap-to-order puzzle                                              */
/* ------------------------------------------------------------------ */

function OrderStage({ items, onFinish, prompt }: StageProps & { items: OrderItem[]; prompt?: string }) {
  const correctIds = useMemo(() => items.map((i) => i.id), [items]);
  const shuffled = useMemo(() => shuffle(items), [items]);
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const tap = (id: string) => {
    if (checked || picked.includes(id)) return;
    setPicked((prev) => [...prev, id]);
  };

  const reset = () => {
    setPicked([]);
    setChecked(false);
    setFinalScore(0);
  };

  const check = () => {
    const hits = picked.reduce((acc, id, i) => acc + (id === correctIds[i] ? 1 : 0), 0);
    setFinalScore(clampScore((hits / items.length) * 100));
    setChecked(true);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground text-center">
        Tap the cards in the right order. {prompt}
      </p>

      <div className="space-y-2">
        {shuffled.map((item) => {
          const position = picked.indexOf(item.id);
          const isPicked = position >= 0;
          const isCorrectPosition = checked && correctIds[position] === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => tap(item.id)}
              disabled={isPicked}
              className={cn(
                'w-full text-left rounded-xl border-2 p-3 transition-all flex items-center gap-3',
                isPicked
                  ? checked
                    ? isCorrectPosition
                      ? 'bg-emerald-500/10 border-emerald-500/50'
                      : 'bg-rose-500/10 border-rose-500/50'
                    : 'bg-muted border-emerald-500/40'
                  : 'bg-card border-border hover:border-emerald-400 hover:shadow-sm'
              )}
            >
              <span
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                  isPicked ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'
                )}
              >
                {isPicked ? position + 1 : '·'}
              </span>
              <span>
                <span className="block text-sm font-bold">{item.label}</span>
                <span className="block text-xs text-muted-foreground">{item.hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      {checked && (
        <p
          className={cn(
            'text-center text-sm font-semibold',
            finalScore >= 100 ? 'text-emerald-600' : 'text-amber-600'
          )}
        >
          {finalScore >= 100 ? 'Perfect order! 🎯' : `${finalScore}% in order — good instinct.`}
        </p>
      )}

      <div className="flex gap-2">
        {picked.length > 0 && !checked && (
          <Button variant="outline" onClick={reset} className="flex-1">
            <RotateCcw className="h-4 w-4 mr-1.5" /> Reset
          </Button>
        )}
        {!checked ? (
          <Button
            className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
            disabled={picked.length !== items.length}
            onClick={check}
          >
            Check order
          </Button>
        ) : (
          <Button className="flex-1" onClick={() => onFinish(finalScore)}>
            Continue <ArrowRight className="h-4 w-4 ml-1.5" />
          </Button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Karaoke reading                                                  */
/* ------------------------------------------------------------------ */

function KaraokeStage({ phrases, onFinish }: StageProps & { phrases: string[] }) {
  const [index, setIndex] = useState(0);
  const done = index + 1 >= phrases.length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
        <span>Line {index + 1} of {phrases.length}</span>
        <span>Read it out loud 🎤</span>
      </div>

      <div className="max-h-[240px] overflow-y-auto pr-1 space-y-2">
        {phrases.map((line, i) => {
          const isCurrent = i === index;
          const isDone = i < index;
          return (
            <motion.div
              key={line}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'rounded-xl border-2 p-3 flex items-start gap-2 transition-all',
                isCurrent
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                  : isDone
                  ? 'border-emerald-500/20 bg-emerald-500/5 opacity-75'
                  : 'border-border bg-card opacity-70'
              )}
            >
              <span
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
                  isCurrent
                    ? 'bg-emerald-500 text-white'
                    : isDone
                    ? 'bg-emerald-500/20 text-emerald-700'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {isDone ? '✓' : i + 1}
              </span>
              <p className={cn('text-sm font-semibold leading-snug', isCurrent && 'text-base font-extrabold')}>
                {line}
              </p>
              {isCurrent && (
                <span className="ml-auto shrink-0 text-[10px] font-bold uppercase text-emerald-600">now</span>
              )}
            </motion.div>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-muted-foreground">
        Every line stays on screen, so you can read all of them while you record.
      </p>

      <Button
        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
        onClick={() => (done ? onFinish(100) : setIndex((i) => i + 1))}
      >
        {done ? 'I read all three' : 'Next twister'} <ArrowRight className="h-4 w-4 ml-1.5" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Breathing game                                                   */
/* ------------------------------------------------------------------ */

const BREATH_STEPS = [
  { label: 'Breathe in', seconds: 4, scale: 1.22 },
  { label: 'Breathe out', seconds: 6, scale: 0.82 },
  { label: 'Breathe in', seconds: 4, scale: 1.22 },
  { label: 'Breathe out', seconds: 6, scale: 0.82 },
];
const BREATH_CUMULATIVE = [4, 10, 14, 20];
const BREATH_TOTAL = 20;

function BreathingStage({ onFinish }: StageProps) {
  const [elapsed, setElapsed] = useState(0);
  const [taps, setTaps] = useState(0);
  const done = elapsed >= BREATH_TOTAL;

  useEffect(() => {
    if (done) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => Math.min(BREATH_TOTAL, Number((value + 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(timer);
  }, [done]);

  const step = Math.max(0, BREATH_CUMULATIVE.findIndex((end) => elapsed < end));
  const current = BREATH_STEPS[Math.min(step, BREATH_STEPS.length - 1)];
  const stepStart = step === 0 ? 0 : BREATH_CUMULATIVE[step - 1];
  const remaining = Math.max(0, Math.ceil(current.seconds - (elapsed - stepStart)));
  const score = clampScore(100 - Math.abs(taps - BREATH_STEPS.length) * 10);

  return (
    <div className="space-y-5 text-center">
      <p className="text-sm text-muted-foreground">
        Follow the circle and tap it once each time the breath changes.
      </p>

      <div className="relative h-44 flex items-center justify-center">
        <motion.button
          type="button"
          onClick={() => setTaps((t) => t + 1)}
          className="w-28 h-28 rounded-full bg-gradient-to-br from-teal-400 to-emerald-600 text-white shadow-xl shadow-emerald-500/30 flex flex-col items-center justify-center font-bold"
          animate={{ scale: current.scale }}
          transition={{ duration: current.seconds, ease: 'easeInOut' }}
        >
          <Wind className="h-6 w-6 mb-1" />
          <span className="text-[11px] uppercase tracking-wide">tap the beat</span>
        </motion.button>
      </div>

      <div>
        <p className="text-lg font-extrabold">{done ? 'Beautifully grounded 🌿' : current.label}</p>
        {!done && <p className="text-xs text-muted-foreground">{remaining}s · {taps} taps</p>}
      </div>

      <Button
        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
        disabled={!done}
        onClick={() => onFinish(score)}
      >
        {done ? 'Continue grounded' : 'Breathe with the circle…'}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Live posture hold                                                */
/* ------------------------------------------------------------------ */

const CHECKPOINT_SECONDS = 8;

function PostureHoldStage({ onFinish, challenges }: StageProps & { challenges: string[] }) {
  const cues = challenges.length > 0 ? challenges : ['Sit tall', 'Shoulders relaxed', 'Chin level', 'Feet planted'];
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camera, setCamera] = useState<'requesting' | 'live' | 'off'>('requesting');
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const [finishedAll, setFinishedAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCamera('live');
      } catch {
        if (!cancelled) setCamera('off');
      }
    };
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!holding || finishedAll) return;
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(CHECKPOINT_SECONDS, Number((value + 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(timer);
  }, [holding, finishedAll]);

  // Finish the current 8-second checkpoint, then unlock the next cue.
  useEffect(() => {
    if (!holding || finishedAll || progress < CHECKPOINT_SECONDS) return;
    setHolding(false);
    setDone((prev) => (prev.includes(active) ? prev : [...prev, active]));
    setProgress(0);
    if (active + 1 >= cues.length) {
      setFinishedAll(true);
    } else {
      setActive(active + 1);
    }
  }, [progress, holding, finishedAll, active, cues.length]);

  const score = clampScore((done.length / cues.length) * 100);
  const currentCue = finishedAll ? 'All checkpoints done' : cues[active];

  return (
    <div className="space-y-4">
      <div className="relative rounded-2xl overflow-hidden border-2 border-border bg-slate-900 aspect-video">
        <video ref={videoRef} muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
        {camera !== 'live' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-300 p-4">
            {camera === 'requesting' ? (
              <p className="text-sm animate-pulse">Waking up the camera…</p>
            ) : (
              <>
                <CameraOff className="h-7 w-7 mb-2" />
                <p className="text-sm font-semibold">No camera — that is fine.</p>
                <p className="text-xs text-slate-400">Hold each cue and use the meter below.</p>
              </>
            )}
          </div>
        )}
        {/* Tall meter overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-white mb-1">
            <span className="flex items-center gap-1">
              <Video className="h-3 w-3" /> Checkpoint {Math.min(done.length + 1, cues.length)} of {cues.length}
            </span>
            <span>{progress.toFixed(1)}s / {CHECKPOINT_SECONDS}s</span>
          </div>
          <Progress value={(progress / CHECKPOINT_SECONDS) * 100} className="h-2 bg-white/20" />
        </div>
      </div>

      <div className="space-y-0.5 text-center">
        <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          {finishedAll ? 'Hold complete 🎉' : `Checkpoint ${active + 1} of ${cues.length}`}
        </p>
        <p className="text-sm font-bold text-foreground/90">{currentCue}</p>
        <p className="text-xs text-muted-foreground">
          One cue at a time. Hold each for {CHECKPOINT_SECONDS} seconds and keep breathing.
        </p>
      </div>

      <ol className="rounded-xl border bg-muted/40 p-3 space-y-1.5">
        {cues.map((cue, index) => {
          const isDone = done.includes(index);
          const isCurrent = index === active && !finishedAll;
          return (
            <li
              key={cue}
              className={cn(
                'flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs',
                isDone && 'bg-emerald-500/10 text-emerald-700',
                isCurrent && 'bg-background ring-1 ring-emerald-500/40'
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : isCurrent
                      ? 'bg-emerald-500/15 text-emerald-700'
                      : 'bg-muted text-muted-foreground'
                )}
              >
                {isDone ? '✓' : index + 1}
              </span>
              <span className="leading-snug">{cue}</span>
            </li>
          );
        })}
      </ol>

      {!finishedAll ? (
        <div className="flex gap-2">
          <Button
            className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
            onClick={() => setHolding((h) => !h)}
          >
            {holding
              ? 'Pause checkpoint'
              : progress > 0
                ? `Resume checkpoint ${active + 1}`
                : `Start checkpoint ${active + 1}`}
          </Button>
          <Button
            variant="outline"
            disabled={done.length === 0}
            onClick={() => {
              setHolding(false);
              onFinish(score);
            }}
          >
            Finish ({score})
          </Button>
        </div>
      ) : (
        <Button
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
          onClick={() => onFinish(100)}
        >
          All {cues.length} checkpoints done — continue <ArrowRight className="h-4 w-4 ml-1.5" />
        </Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Filler hunt                                                      */
/* ------------------------------------------------------------------ */

const FILLER_WORDS = new Set(['um', 'uh', 'like', 'basically', 'so', 'you', 'know', 'actually', 'literally', 'right']);

function FillerHuntStage({ text, onFinish }: StageProps & { text: string }) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const fillerIndexes = useMemo(
    () =>
      new Set(
        words
          .map((word, index) => ({ word: word.replace(/[^a-z]/gi, '').toLowerCase(), index }))
          .filter(({ word }) => FILLER_WORDS.has(word))
          .map(({ index }) => index)
      ),
    [words]
  );
  const [tapped, setTapped] = useState<Record<number, boolean>>({});
  const [seconds, setSeconds] = useState(20);
  const [finished, setFinished] = useState(false);
  const finishedRef = useRef(false);

  const finish = useCallback(
    (extra: Record<number, boolean> = {}) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const merged = { ...tapped, ...extra };
      const found = [...fillerIndexes].filter((i) => merged[i]).length;
      const wrong = Object.entries(merged).filter(
        ([index, hit]) => hit && !fillerIndexes.has(Number(index))
      ).length;
      setFinished(true);
      onFinish(clampScore((found / Math.max(1, fillerIndexes.size)) * 100 - wrong * 8));
    },
    [fillerIndexes, onFinish, tapped]
  );

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          finish();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, finish]);

  const tapWord = (index: number) => {
    if (finished) return;
    setTapped((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
        <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-orange-500" /> Find every filler</span>
        <span className={seconds <= 5 ? 'text-rose-500 font-bold' : ''}>{seconds}s left</span>
      </div>
      <Progress value={(seconds / 20) * 100} className="h-2" />

      <div className="rounded-2xl border bg-card p-4 flex flex-wrap gap-1.5">
        {words.map((word, index) => {
          const isTapped = tapped[index];
          const isFiller = fillerIndexes.has(index);
          return (
            <button
              key={`${word}-${index}`}
              type="button"
              onClick={() => tapWord(index)}
              className={cn(
                'rounded-lg px-2 py-1 text-sm font-medium transition-all',
                isTapped
                  ? isFiller
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-500 text-white'
                  : 'bg-muted hover:bg-emerald-500/20'
              )}
            >
              {word}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Tap <b>um</b>, <b>uh</b>, <b>like</b>, <b>you know</b>… then we will re-say it clean.
      </p>

      <Button className="w-full" onClick={() => finish()} disabled={finished}>
        {finished ? 'Scored' : 'I found them all'}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Say it three ways                                                */
/* ------------------------------------------------------------------ */

function SayThreeWaysStage({ emotions, onFinish }: StageProps & { emotions: string[] }) {
  const [done, setDone] = useState<string[]>([]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-muted/60 border p-4 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">The line</p>
        <p className="text-xl font-extrabold mt-1">“I’m fine, thanks for asking.”</p>
      </div>

      <div className="grid gap-2">
        {emotions.map((emotion) => {
          const isDone = done.includes(emotion);
          return (
            <button
              key={emotion}
              type="button"
              onClick={() => setDone((prev) => (prev.includes(emotion) ? prev : [...prev, emotion]))}
              className={cn(
                'rounded-xl border-2 p-3 text-left font-bold transition-all flex items-center justify-between',
                isDone ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-700' : 'bg-card border-border hover:border-emerald-400'
              )}
            >
              <span>Say it {emotion}</span>
              <span className={cn('text-xs', isDone ? 'text-emerald-600' : 'text-muted-foreground')}>
                {isDone ? '✓ said it' : 'tap when done'}
              </span>
            </button>
          );
        })}
      </div>

      <Button
        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold"
        disabled={done.length < emotions.length}
        onClick={() => onFinish(100)}
      >
        {done.length < emotions.length ? `${done.length}/${emotions.length} versions done` : 'All three — continue'}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Pick the best line                                               */
/* ------------------------------------------------------------------ */

function PitchBuilderStage({ choices, onFinish }: StageProps & { choices: ChoiceItem[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const correctIndex = choices.findIndex((c) => c.correct);
  const isCorrect = picked === correctIndex;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground text-center">Which line would you actually say? Pick the strongest one.</p>
      {choices.map((choice, index) => {
        const selected = picked === index;
        const showCorrect = picked !== null && index === correctIndex;
        return (
          <button
            key={choice.text}
            type="button"
            disabled={picked !== null}
            onClick={() => setPicked(index)}
            className={cn(
              'w-full text-left rounded-xl border-2 p-3 text-sm font-medium transition-all',
              selected && isCorrect && 'bg-emerald-500/10 border-emerald-500/60',
              selected && !isCorrect && 'bg-rose-500/10 border-rose-500/60',
              !selected && showCorrect && 'bg-emerald-500/10 border-emerald-500/60',
              picked === null && 'bg-card border-border hover:border-emerald-400'
            )}
          >
            <span className="mr-1.5">{selected ? (isCorrect ? '✅' : '❌') : showCorrect ? '✅' : '•'}</span>
            {choice.text}
          </button>
        );
      })}

      {picked !== null && (
        <p className={cn('text-xs text-center font-semibold', isCorrect ? 'text-emerald-600' : 'text-amber-600')}>
          {isCorrect ? 'That one opens a real conversation. 🌱' : 'Warm and specific always beats generic. Try the first one next time.'}
        </p>
      )}

      <Button className="w-full" disabled={picked === null} onClick={() => onFinish(isCorrect ? 100 : 55)}>
        Use this line <ArrowRight className="h-4 w-4 ml-1.5" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Curveball roulette                                               */
/* ------------------------------------------------------------------ */

function CurveballStage({ topics, onFinish }: StageProps & { topics: string[] }) {
  const [spinning, setSpinning] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearInterval(t)), []);

  const spin = () => {
    if (spinning || ready) return;
    setSpinning(true);
    const shuffleTimer = window.setInterval(() => {
      setTopic(topics[Math.floor(Math.random() * topics.length)]);
    }, 90);
    timers.current.push(shuffleTimer);

    window.setTimeout(() => {
      window.clearInterval(shuffleTimer);
      const chosen = topics[Math.floor(Math.random() * topics.length)];
      setTopic(chosen);
      setSpinning(false);
      setCountdown(5);
      const counter = window.setInterval(() => {
        setCountdown((value) => {
          if (value === null) return null;
          if (value <= 1) {
            window.clearInterval(counter);
            setReady(true);
            return 0;
          }
          return value - 1;
        });
      }, 1000);
      timers.current.push(counter);
    }, 1600);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="rounded-2xl border-2 border-violet-400/40 bg-gradient-to-br from-violet-500/10 via-card to-fuchsia-500/10 p-6 min-h-[120px] flex flex-col items-center justify-center">
        <p className="text-[11px] font-bold uppercase tracking-wide text-violet-500">Your curveball</p>
        <motion.p
          key={topic ?? 'idle'}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn('text-lg font-extrabold mt-1', spinning && 'blur-[1px]')}
        >
          {topic ?? 'Spin to get a surprise topic'}
        </motion.p>
        {countdown !== null && countdown > 0 && (
          <p className="mt-2 text-3xl font-extrabold text-violet-600">{countdown}</p>
        )}
        {ready && <p className="mt-2 text-xs font-bold text-emerald-600">Time! Answer out loud now.</p>}
      </div>

      {!ready ? (
        <Button className="w-full bg-violet-500 hover:bg-violet-400 text-white font-bold" onClick={spin} disabled={spinning}>
          {spinning ? 'Spinning…' : countdown !== null ? 'Get ready…' : 'Spin the wheel 🎡'}
        </Button>
      ) : (
        <Button className="w-full" onClick={() => onFinish(90)}>
          I answered — continue <ArrowRight className="h-4 w-4 ml-1.5" />
        </Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Router                                                              */
/* ------------------------------------------------------------------ */

export function MiniGameStage({ level, onFinish }: { level: PlayLevel; onFinish: (score: number) => void }) {
  const game = level.game;

  switch (game.kind) {
    case 'swipe_quiz':
    case 'listening_quiz':
      return <QuizStage items={game.quiz ?? []} onFinish={onFinish} />;
    case 'drag_order':
      return <OrderStage items={game.order ?? []} onFinish={onFinish} />;
    case 'karaoke':
      return <KaraokeStage phrases={game.phrases ?? []} onFinish={onFinish} />;
    case 'breathing':
      return <BreathingStage onFinish={onFinish} />;
    case 'posture_hold':
      return <PostureHoldStage onFinish={onFinish} challenges={game.challenges ?? []} />;
    case 'filler_hunt':
      return <FillerHuntStage text={game.fillers ?? ''} onFinish={onFinish} />;
    case 'say_three_ways':
      return <SayThreeWaysStage emotions={game.emotions ?? []} onFinish={onFinish} />;
    case 'pitch_builder':
      return <PitchBuilderStage choices={game.choices ?? []} onFinish={onFinish} />;
    case 'curveball':
      return <CurveballStage topics={game.topics ?? []} onFinish={onFinish} />;
    default:
      return <KaraokeStage phrases={game.phrases ?? ['Speak clearly for 20 seconds.']} onFinish={onFinish} />;
  }
}
