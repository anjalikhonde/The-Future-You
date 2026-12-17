import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { learnLessons } from "@/data/flashLessons";
import LearnLessonPage, { LegacyFlashLessonRedirect } from "./LearnLessonPage";

vi.mock("@/components/AppLayout", () => ({
  AppLayout: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const renderLearnRoute = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/learn/flash/:lessonId" element={<LegacyFlashLessonRedirect />} />
      <Route path="/learn/:lessonId" element={<LearnLessonPage />} />
    </Routes>
  </MemoryRouter>,
);

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Learn lesson routes", () => {
  it("opens each canonical lesson ID exactly as its catalog entry", () => {
    for (const lesson of learnLessons) {
      const { unmount } = renderLearnRoute(`/learn/${lesson.id}`);
      expect(screen.getByRole("heading", { level: 1, name: lesson.title })).toBeTruthy();
      const introduction = lesson.content.find((block) => block.type === "paragraph");
      expect(introduction).toBeDefined();
      if (!introduction || introduction.type !== "paragraph") throw new Error(`Missing introduction for ${lesson.id}`);
      expect(screen.getByText(introduction.paragraphs[0])).toBeTruthy();
      expect(screen.getByRole("heading", { level: 2, name: lesson.visual.title })).toBeTruthy();
      expect(screen.getByText(lesson.recap)).toBeTruthy();
      expect(screen.getByRole("heading", { name: "Watch and learn more" })).toBeTruthy();
      unmount();
    }
  });

  it("redirects legacy lesson URLs to canonical lessons without showing obsolete pages", () => {
    const { unmount } = renderLearnRoute("/learn/flash/seven-cs");
    expect(screen.getByRole("heading", { level: 1, name: "The 7 Cs of Communication" })).toBeTruthy();
    unmount();

    renderLearnRoute("/learn/cutting-filler-words");
    expect(screen.getByRole("heading", { level: 1, name: "Five Habits to Stop" })).toBeTruthy();
  });

  it("does not resolve unknown or obsolete IDs as lessons", () => {
    renderLearnRoute("/learn/obsolete-lesson");
    expect(screen.getByRole("heading", { name: "Lesson not found" })).toBeTruthy();
  });
});
