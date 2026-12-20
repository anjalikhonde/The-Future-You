import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Gamepad2 } from "lucide-react";
import { LearnCourse } from "@/components/learn/LearnCourse";
import { LearnWorkspace } from "@/components/learn/LearnWorkspace";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { learnLessons } from "@/data/learnCourse";
import {
  getCanonicalLearnLessonId,
  loadLearnProgress,
  saveLastActiveLearnLessonId,
  saveLearnProgress,
  syncLearnProgress,
  type LearnProgress,
} from "@/data/learnProgress";

export default function LearnLessonPage() {
  const { lessonId = "" } = useParams();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const canonicalId = getCanonicalLearnLessonId(lessonId);
  const [progress, setProgress] = useState<Record<string, LearnProgress>>(() =>
    loadLearnProgress(userId)
  );
  const lesson = learnLessons.find((item) => item.id === canonicalId);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, []);

  const queueSync = useCallback(() => {
    if (!userId) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      syncTimer.current = null;
      void syncLearnProgress(userId).then((res) => {
        if (mounted.current) setProgress(res.progress);
      });
    }, 1500);
  }, [userId]);

  // Reload user-scoped progress whenever the authenticated Supabase UUID changes (account switch / logout).
  useEffect(() => {
    setProgress(loadLearnProgress(userId));
    if (!userId) return;
    let cancelled = false;
    const sync = () => {
      void syncLearnProgress(userId).then((res) => {
        if (!cancelled && mounted.current) setProgress(res.progress);
      });
    };
    sync();
    const handleOnline = () => sync();
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") sync();
    };
    window.addEventListener("online", handleOnline);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (syncTimer.current) {
        clearTimeout(syncTimer.current);
        syncTimer.current = null;
      }
      // Flush any debounced progress for the outgoing user before switching scopes.
      void syncLearnProgress(userId);
    };
  }, [userId]);

  useEffect(() => {
    if (lesson) saveLastActiveLearnLessonId(lesson.id, userId);
  }, [lesson, userId]);

  if (canonicalId && canonicalId !== lessonId) {
    return <Navigate to={`/learn/${canonicalId}`} replace />;
  }

  if (!lesson) {
    return (
      <LearnWorkspace activeLessonId={null} progress={progress}>
        <Card className="mx-auto max-w-xl space-y-4 p-6 text-center">
          <h1 className="text-xl font-semibold">Lesson not found</h1>
          <p className="text-sm text-muted-foreground">This lesson is not part of the current Learn course.</p>
          <Button asChild variant="outline">
            <Link to="/learn">Back to Learn</Link>
          </Button>
        </Card>
      </LearnWorkspace>
    );
  }

  const saveProgress = (update: LearnProgress) => {
    const saved = saveLearnProgress(lesson.id, update, userId);
    if (saved) {
      setProgress((current) => ({ ...current, [lesson.id]: saved }));
    }
    return saved;
  };

  const handleBlockChange = (index: number) => {
    saveProgress({ currentCardIndex: index });
    queueSync();
  };

  const markComplete = () => {
    saveProgress({
      done: true,
      currentCardIndex: Math.max(progress[lesson.id]?.currentCardIndex ?? 0, lesson.content.length),
    });
    if (userId) {
      void syncLearnProgress(userId).then((res) => {
        if (mounted.current) setProgress(res.progress);
      });
    }
  };

  const lessonIndex = learnLessons.findIndex((item) => item.id === lesson.id);
  const previousLesson = learnLessons[lessonIndex - 1];
  const nextLesson = learnLessons[lessonIndex + 1];

  return (
    <LearnWorkspace activeLessonId={lesson.id} progress={progress}>
      <div className="mx-auto max-w-4xl">
        <Button asChild variant="ghost" className="mb-5">
          <Link to="/learn"><ArrowLeft className="mr-2 h-4 w-4" /> Course welcome</Link>
        </Button>

        <LearnCourse
          key={lesson.id}
          lesson={lesson}
          completed={progress[lesson.id]?.done === true}
          initialBlockIndex={progress[lesson.id]?.currentCardIndex ?? 0}
          onBlockChange={handleBlockChange}
          onComplete={markComplete}
        />

        <section className="mx-auto mt-8 max-w-3xl" aria-label="Lesson practice">
          <Card className="flex flex-col items-start justify-between gap-4 border-green-200 bg-green-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Gamepad2 className="mt-1 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">Practise in Play mode</h2>
                <p className="mt-1 text-sm text-muted-foreground">Continue with the verified matching challenge.</p>
              </div>
            </div>
            <Button asChild className="w-full bg-green-600 text-white hover:bg-green-700 sm:w-auto">
              <Link to={`/play?level=${lesson.playLevelId}`}>
                Open Play challenge <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </Card>
        </section>

        <nav className="mx-auto mt-8 flex max-w-3xl justify-between gap-4" aria-label="Course lessons">
          {previousLesson ? (
            <Button asChild variant="outline">
              <Link to={`/learn/${previousLesson.id}`}><ArrowLeft className="mr-2 h-4 w-4" />Previous</Link>
            </Button>
          ) : <span />}
          {nextLesson && (
            <Button asChild variant="outline">
              <Link to={`/learn/${nextLesson.id}`}>Next lesson<ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          )}
        </nav>
      </div>
    </LearnWorkspace>
  );
}

export function LegacyFlashLessonRedirect() {
  const { lessonId = "" } = useParams();
  const canonicalId = getCanonicalLearnLessonId(lessonId);
  return <Navigate to={canonicalId ? `/learn/${canonicalId}` : "/learn"} replace />;
}
