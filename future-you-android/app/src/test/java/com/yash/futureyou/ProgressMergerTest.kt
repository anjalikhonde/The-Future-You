package com.yash.futureyou

import com.yash.futureyou.data.learn.LearnLessonProgress
import com.yash.futureyou.data.repository.ProgressMerger
import org.junit.Assert.assertEquals
import org.junit.Test

class ProgressMergerTest {

    @Test
    fun newerLocalCardPositionIsPreservedAgainstOlderRemoteRow() {
        val remoteUpdatedAt = ProgressMerger.parseTimestampToEpochMs("2026-12-18T10:00:00.123456+00:00")
        val local = LearnLessonProgress(
            lessonId = "seven-cs",
            currentCardIndex = 5,
            updatedAtEpochMs = remoteUpdatedAt + 60_000L,
            pendingSync = true
        )
        val remote = LearnLessonProgress(
            lessonId = "seven-cs",
            currentCardIndex = 1,
            updatedAtEpochMs = remoteUpdatedAt,
            pendingSync = false
        )

        val merged = ProgressMerger.mergeLearnProgress(local, remote)
        assertEquals(5, merged.currentCardIndex)
        assertEquals(true, merged.pendingSync)
        assertEquals(remoteUpdatedAt + 60_000L, merged.updatedAtEpochMs)
    }

    @Test
    fun newerRemoteCardPositionWinsWhenLocalIsStale() {
        val local = LearnLessonProgress(
            lessonId = "seven-cs",
            currentCardIndex = 1,
            updatedAtEpochMs = 1_000L
        )
        val remote = LearnLessonProgress(
            lessonId = "seven-cs",
            currentCardIndex = 4,
            updatedAtEpochMs = 5_000L
        )

        assertEquals(4, ProgressMerger.mergeLearnProgress(local, remote).currentCardIndex)
    }

    @Test
    fun parsesPostgresTimestampsIncludingMicrosecondsAndOffsets() {
        assertEquals(
            ProgressMerger.parseTimestampToEpochMs("2026-12-18T10:00:00.123Z"),
            ProgressMerger.parseTimestampToEpochMs("2026-12-18T10:00:00.123456+00:00")
        )
        assertEquals(
            ProgressMerger.parseTimestampToEpochMs("2026-12-18T10:00:00+00:00"),
            ProgressMerger.parseTimestampToEpochMs("2026-12-18T10:00:00Z")
        )
        assertEquals(0L, ProgressMerger.parseTimestampToEpochMs(null))
        assertEquals(0L, ProgressMerger.parseTimestampToEpochMs("not-a-timestamp"))
    }
}
