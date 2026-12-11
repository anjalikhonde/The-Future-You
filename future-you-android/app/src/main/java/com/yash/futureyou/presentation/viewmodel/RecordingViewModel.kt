package com.yash.futureyou.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.yash.futureyou.domain.model.Recording
import com.yash.futureyou.domain.repository.RecordingRepository
import com.yash.futureyou.domain.repository.UserProfileRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import dagger.hilt.android.lifecycle.HiltViewModel

@HiltViewModel
class RecordingViewModel @Inject constructor(
    private val recordingRepository: RecordingRepository,
    private val userProfileRepository: UserProfileRepository
) : ViewModel() {

    private val _prompts = MutableStateFlow<List<String>>(getDefaultPrompts())
    val prompts: StateFlow<List<String>> = _prompts

    private val _currentPromptIndex = MutableStateFlow(0)
    val currentPromptIndex: StateFlow<Int> = _currentPromptIndex

    fun getCurrentPrompt(): String {
        val list = _prompts.value
        return if (list.isNotEmpty()) list[_currentPromptIndex.value % list.size] else getDefaultPrompts().first()
    }

    fun nextPrompt() {
        _currentPromptIndex.value = (_currentPromptIndex.value + 1) % _prompts.value.size
    }

    suspend fun saveRecording(recording: Recording) {
        recordingRepository.save(recording)
        // Update user profile stats
        userProfileRepository.getCurrent().first().let { profile ->
            profile?.let { p ->
                val updated = p.copy(
                    totalRecordings = p.totalRecordings + 1,
                    totalDurationSeconds = p.totalDurationSeconds + recording.durationSeconds,
                    lastRecordingDate = java.util.Date(),
                    updatedAt = java.util.Date()
                )
                userProfileRepository.save(updated)
            }
        }
    }

    private fun getDefaultPrompts(): List<String> {
        return listOf(
            "Describe a challenge you overcame recently",
            "Explain a project you're proud of",
            "What's your biggest professional goal?",
            "Tell me about a time you failed and what you learned",
            "How would you introduce yourself to a new team?",
            "What's a skill you're currently improving?",
            "Describe your ideal work environment",
            "What's the best feedback you've ever received?"
        )
    }
}