package com.yash.futureyou.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.yash.futureyou.domain.model.UserProfile
import com.yash.futureyou.domain.repository.UserProfileRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import dagger.hilt.android.lifecycle.HiltViewModel

@HiltViewModel
class OnboardingViewModel @Inject constructor(
    private val userProfileRepository: UserProfileRepository
) : ViewModel() {

    // Form state
    var role: String = ""
    var primaryGoal: String = ""
    var selectedTopics: MutableSet<String> = mutableSetOf()
    var speakingStyle: String = ""
    var comfortLevel: String = ""
    var preferredLength: Int = 2
    var languages: MutableSet<String> = mutableSetOf()

    private val _hasCompletedOnboarding = MutableStateFlow(false)
    val hasCompletedOnboarding: StateFlow<Boolean> = _hasCompletedOnboarding

    init {
        checkOnboardingStatus()
    }

    private fun checkOnboardingStatus() {
        viewModelScope.launch {
            userProfileRepository.getCurrent().collect { profile ->
                _hasCompletedOnboarding.value = profile?.hasCompletedOnboarding == true
            }
        }
    }

    fun markOnboardingComplete() {
        val profile = UserProfile(
            role = role,
            primaryGoal = primaryGoal,
            selectedTopics = selectedTopics.toList(),
            speakingStyle = speakingStyle,
            comfortLevel = comfortLevel,
            preferredLengthMinutes = preferredLength,
            languages = languages.toList(),
            hasCompletedOnboarding = true,
            createdAt = java.util.Date(),
            updatedAt = java.util.Date()
        )
        viewModelScope.launch {
            userProfileRepository.save(profile)
            _hasCompletedOnboarding.value = true
        }
    }

    fun isStepValid(step: Int): Boolean {
        return when (step) {
            0 -> true // Welcome
            1 -> role.isNotBlank() && primaryGoal.isNotBlank()
            2 -> selectedTopics.size >= 2 && selectedTopics.size <= 4
            3 -> speakingStyle.isNotBlank() && comfortLevel.isNotBlank()
            4 -> languages.isNotEmpty()
            else -> true
        }
    }
}