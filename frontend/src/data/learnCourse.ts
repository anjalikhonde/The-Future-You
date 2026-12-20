// Canonical Learn course adapter reading shared-content/learn/course-blocks.json.
// Android continues to consume the 7-card shared-content/learn/lessons.json format.
import courseBlocksJson from '@shared-content/learn/course-blocks.json';
import { resolveCanonicalLearnId } from '@/lib/shared-content';
import type { LearnContentBlock, LearnDiagram, LearnLesson, Level, PlayLevelId } from './learnTypes';

interface RawCourseEntry {
  lessonId: string;
  title: string;
  level: string;
  order: number;
  minutes: number;
  recap: string;
  playLevelId: string;
  video: { title: string; url: string };
  visual: LearnDiagram;
  content: LearnContentBlock[];
}

interface RawCourseBlocksFile {
  schemaVersion: number;
  contentVersion: string;
  lessonAliases?: Record<string, string>;
  courses: RawCourseEntry[];
}

const rawFile = courseBlocksJson as unknown as RawCourseBlocksFile;

// Alias map combining PR #33 long-slug aliases with canonical shared-content legacyLearnId mappings.
export const courseLessonAliases: Readonly<Record<string, string>> = {
  ...(rawFile.lessonAliases ?? {}),
};

export const learnLessons: LearnLesson[] = [...(rawFile.courses ?? [])]
  .sort((a, b) => a.order - b.order)
  .map((entry) => ({
    id: entry.lessonId,
    title: entry.title,
    level: entry.level as Level,
    order: entry.order,
    minutes: entry.minutes,
    recap: entry.recap,
    visual: entry.visual,
    playLevelId: entry.playLevelId as PlayLevelId,
    video: entry.video,
    content: entry.content,
  }));

export const getCanonicalCourseLessonId = (rawId: string): string | null => {
  if (!rawId) return null;
  if (learnLessons.some((l) => l.id === rawId)) return rawId;
  const fromCourseAlias = courseLessonAliases[rawId];
  if (fromCourseAlias && learnLessons.some((l) => l.id === fromCourseAlias)) return fromCourseAlias;
  const fromShared = resolveCanonicalLearnId(rawId);
  return learnLessons.some((l) => l.id === fromShared) ? fromShared : null;
};

export const getCourseLessonById = (rawId: string): LearnLesson | undefined => {
  const canonicalId = getCanonicalCourseLessonId(rawId);
  return canonicalId ? learnLessons.find((l) => l.id === canonicalId) : undefined;
};
