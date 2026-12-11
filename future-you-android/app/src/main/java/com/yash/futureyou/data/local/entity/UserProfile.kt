package com.yash.futureyou.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.TypeConverters
import com.yash.futureyou.data.local.converter.DateConverter
import com.yash.futureyou.data.local.converter.ListConverter
import kotlinx.serialization.Serializable
import java.util.*

@Entity(tableName = "user_profiles")
@Serializable
data class UserProfile(
    @PrimaryKey
    val id: String = "current_user",
    val email: String = "",
    val displayName: String = "",
    val photoUrl: String = "",
    val role: String = "",
    val primaryGoal: String = "",
    val selectedTopics: List<String> = emptyList(),
    val speakingStyle: String = "",
    val comfortLevel: String = "",
    val preferredLengthMinutes: Int = 2,
    val languages: List<String> = emptyList(),
    val hasCompletedOnboarding: Boolean = false,
    val totalRecordings: Int = 0,
    val totalDurationSeconds: Long = 0,
    val currentStreak: Int = 0,
    val longestStreak: Int = 0,
    val lastRecordingDate: Date? = null,
    val createdAt: Date = Date(),
    val updatedAt: Date = Date()
) {
    @TypeConverters(ListConverter::class)
    var selectedTopics: List<String> = selectedTopics
        @Suppress("UNUSED_PARAMETER") set(value) { field = value }

    @TypeConverters(ListConverter::class)
    var languages: List<String> = languages
        @Suppress("UNUSED_PARAMETER") set(value) { field = value }

    @TypeConverters(DateConverter::class)
    var createdAt: Date = createdAt
        @Suppress("UNUSED_PARAMETER") set(value) { field = value }

    @TypeConverters(DateConverter::class)
    var updatedAt: Date = updatedAt
        @Suppress("UNUSED_PARAMETER") set(value) { field = value }

    @TypeConverters(DateConverter::class)
    var lastRecordingDate: Date? = lastRecordingDate
        @Suppress("UNUSED_PARAMETER") set(value) { field = value }
}