package com.yash.futureyou.presentation

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.material3.Surface
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.yash.futureyou.presentation.theme.FutureYouTheme
import com.yash.futureyou.presentation.onboarding.OnboardingScreen
import com.yash.futureyou.presentation.onboarding.OnboardingViewModel
import com.yash.futureyou.presentation.home.HomeScreen
import com.yash.futureyou.presentation.recording.RecordingScreen
import com.yash.futureyou.presentation.analysis.AnalysisScreen
import com.yash.futureyou.presentation.profile.ProfileScreen
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    private val onboardingViewModel: OnboardingViewModel by hiltViewModel()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            FutureYouTheme {
                Surface(
                    modifier = androidx.compose.ui.Modifier.fillMaxSize(),
                    color = androidx.compose.material3.MaterialTheme.colorScheme.background
                ) {
                    val navController = rememberNavController()
                    val hasCompletedOnboarding by onboardingViewModel.hasCompletedOnboarding.collectAsStateWithLifecycle()

                    NavHost(navController, startDestination = if (hasCompletedOnboarding) "home" else "onboarding") {
                        composable("onboarding") {
                            OnboardingScreen(
                                onComplete = {
                                    onboardingViewModel.markOnboardingComplete()
                                    navController.navigate("home") { popUpTo("onboarding") { inclusive = true } }
                                }
                            )
                        }
                        composable("home") {
                            HomeScreen(
                                onRecordClick = { navController.navigate("recording") },
                                onRecordingClick = { recordingId -> navController.navigate("analysis/$recordingId") }
                            )
                        }
                        composable("recording") {
                            val recordingViewModel: RecordingViewModel = hiltViewModel()
                            RecordingScreen(
                                onComplete = { recordingId -> navController.navigate("analysis/$recordingId") },
                                onCancel = { navController.popBackStack() },
                                viewModel = recordingViewModel
                            )
                        }
                        composable(
                            route = "analysis/{recordingId}",
                            arguments = listOf(androidx.navigation.navArgument("recordingId") { type = androidx.navigation.NavType.StringType })
                        ) { backStackEntry ->
                            val recordingId = backStackEntry.getString()!!
                            val analysisViewModel: AnalysisViewModel = hiltViewModel()
                            analysisViewModel.loadRecording(recordingId)
                            AnalysisScreen(
                                recordingId = recordingId,
                                onBack = { navController.popBackStack() },
                                viewModel = analysisViewModel
                            )
                        }
                        composable("profile") {
                            val profileViewModel: ProfileViewModel = hiltViewModel()
                            ProfileScreen(
                                onClose = { navController.popBackStack() },
                                viewModel = profileViewModel
                            )
                        }
                    }
                }
            }
        }
    }
}