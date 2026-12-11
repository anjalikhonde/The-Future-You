package com.yash.futureyou.presentation.recording

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yash.futureyou.presentation.theme.FutureYouTheme
import com.yash.futureyou.presentation.theme.PrimaryButton
import com.yash.futureyou.presentation.theme.Spacing
import com.yash.futureyou.presentation.theme.MaterialTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.graphics.Color
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.animateFloatAsState
import androidx.compose.animation.core.keyframes
import com.yash.futureyou.presentation.viewmodel.RecordingViewModel
import dagger.hilt.android.lifecycle.HiltViewModel

@Composable
fun RecordingScreen(
    onComplete: (String) -> Unit,
    onCancel: () -> Unit,
    viewModel: RecordingViewModel = hiltViewModel()
) {
    var recordingState by remember { mutableStateOf(RecordingState.READY) }
    var elapsedSeconds by remember { mutableStateOf(0) }
    val currentPrompt = viewModel.getCurrentPrompt()

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Prompt
        Text(
            text = currentPrompt,
            style = MaterialTheme.typography.headlineMedium,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(Spacing.screenPadding)
        )

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xl))

        // Timer / Recording visualization
        Box(
            modifier = Modifier.size(200.dp),
            contentAlignment = Alignment.Center
        ) {
            // Outer pulse ring when recording
            if (recordingState == RecordingState.RECORDING) {
                val pulse by animateFloatAsState(
                    targetValue = 1f,
                    animationSpec = infiniteRepeatable(
                        animation = keyframes {
                            durationMillis = 1500
                            0.8f at 0
                            1.2f at 750
                            0.8f at 1500
                        },
                        repeatMode = RepeatMode.Restart
                    )
                )
                Box(
                    modifier = Modifier
                        .size(200.dp * pulse)
                        .graphicsLayer { this.alpha = 1f - pulse }
                        .background(Color.Transparent, CircleShape)
                        .border(3.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.3f), CircleShape)
                )
            }

            // Main circle
            Box(
                modifier = Modifier
                    .size(160.dp)
                    .background(
                        color = when (recordingState) {
                            RecordingState.READY -> MaterialTheme.colorScheme.primaryContainer
                            RecordingState.RECORDING -> MaterialTheme.colorScheme.primary
                            RecordingState.PAUSED -> MaterialTheme.colorScheme.secondaryContainer
                            RecordingState.DONE -> MaterialTheme.colorScheme.tertiaryContainer
                        },
                        shape = CircleShape
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = when (recordingState) {
                        RecordingState.READY -> "Tap to start"
                        RecordingState.RECORDING -> formatTime(elapsedSeconds)
                        RecordingState.PAUSED -> "Paused at ${formatTime(elapsedSeconds)}"
                        RecordingState.DONE -> "Done!"
                    },
                    style = MaterialTheme.typography.dataTextStyles.TabularDisplay,
                    color = when (recordingState) {
                        RecordingState.READY -> MaterialTheme.colorScheme.onPrimaryContainer
                        RecordingState.RECORDING -> MaterialTheme.colorScheme.onPrimary
                        RecordingState.PAUSED -> MaterialTheme.colorScheme.onSecondaryContainer
                        RecordingState.DONE -> MaterialTheme.colorScheme.onTertiaryContainer
                    },
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(Spacing.md)
                )
            }
        }

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xl))

        // Controls
        Column(
            modifier = Modifier.padding(Spacing.screenPadding),
            verticalArrangement = Arrangement.spacedBy(Spacing.md)
        ) {
            when (recordingState) {
                RecordingState.READY -> {
                    PrimaryButton(onClick = {
                        recordingState = RecordingState.RECORDING
                        // TODO: Start audio recording + timer
                    }) {
                        Text("Start Recording", style = MaterialTheme.typography.labelLarge)
                    }
                }
                RecordingState.RECORDING -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceEvenly
                    ) {
                        androidx.compose.material3.IconButton(
                            onClick = { recordingState = RecordingState.PAUSED },
                            modifier = Modifier.size(56.dp)
                        ) {
                            androidx.compose.material.icons.filled.Pause(
                                modifier = Modifier.size(28.dp),
                                tint = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        androidx.compose.material3.IconButton(
                            onClick = {
                                recordingState = RecordingState.DONE
                                // TODO: Stop recording, save
                            },
                            modifier = Modifier.size(56.dp)
                        ) {
                            androidx.compose.material.icons.filled.Stop(
                                modifier = Modifier.size(28.dp),
                                tint = MaterialTheme.colorScheme.error
                            )
                        }
                    }
                }
                RecordingState.PAUSED -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceEvenly
                    ) {
                        PrimaryButton(onClick = { recordingState = RecordingState.RECORDING }) {
                            Text("Resume", style = MaterialTheme.typography.labelLarge)
                        }
                        androidx.compose.material3.TextButton(onClick = {
                            recordingState = RecordingState.DONE
                        }) {
                            Text("Finish", style = MaterialTheme.typography.labelLarge)
                        }
                    }
                }
                RecordingState.DONE -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceEvenly
                    ) {
                        GhostButton(onClick = {
                            recordingState = RecordingState.READY
                            elapsedSeconds = 0
                        }) {
                            Text("Retake", style = MaterialTheme.typography.labelLarge)
                        }
                        PrimaryButton(onClick = {
                            // TODO: Save recording
                            val recordingId = "recording_${System.currentTimeMillis()}"
                            onComplete(recordingId)
                        }) {
                            Text("Save", style = MaterialTheme.typography.labelLarge)
                        }
                    }
                }
            }
        }
    }
}

enum class RecordingState {
    READY, RECORDING, PAUSED, DONE
}

fun formatTime(seconds: Int): String {
    val mins = seconds / 60
    val secs = seconds % 60
    return String.format("%d:%02d", mins, secs)
}