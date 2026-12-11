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
class ProfileViewModel @Inject constructor(
    private val userProfileRepository: UserProfileRepository
) : ViewModel() {

    private val _profile = MutableStateFlow<UserProfile?>(null)
    val profile: StateFlow<UserProfile?> = _profile

    init {
        loadProfile()
    }

    fun loadProfile() {
        viewModelScope.launch {
            userProfileRepository.getCurrent().collect { profile ->
                _profile.value = profile
            }
        }
    }

    suspend fun updateProfile(block: (UserProfile) -> UserProfile) {
        _profile.value?.let { current ->
            val updated = block(current)
            userProfileRepository.save(updated)
            _profile.value = updated
        }
    }
}