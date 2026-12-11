package com.yash.futureyou.presentation.analysis

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yash.futureyou.presentation.theme.FutureYouTheme
import com.yash.futureyou.presentation.theme.PrimaryButton
import com.yash.futureyou.presentation.theme.GhostButton
import com.yash.futureyou.presentation.theme.Spacing
import com.yash.futureyou.presentation.theme.StandardCard
import com.yash.futureyou.presentation.theme.MaterialTheme
import com.yash.futureyou.presentation.theme.DataTextStyles
import com.yash.futureyou.presentation.viewmodel.AnalysisViewModel
import dagger.hilt.android.lifecycle.hiltViewModel
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.weight

@Composable
fun AnalysisScreen(
    recordingId: String,
    onBack: () -> Unit,
    viewModel: AnalysisViewModel = hiltViewModel()
) {
    val recording by viewModel.recording.collectAsStateWithLifecycle()

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(Spacing.md)
    ) {
        // Header
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(Spacing.screenPadding)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween
            ) {
                GhostButton(onClick = onBack) {
                    Text("← Back", style = MaterialTheme.typography.labelMedium)
                }
                Text("Analysis", style = MaterialTheme.typography.titleLarge)
                androidx.compose.foundation.layout.Spacer(Modifier.width(48.dp)) // Balance
            }
        }

        recording?.let { rec ->
            // Score cards
            StandardCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding)
            ) {
                Column(modifier = Modifier.padding(Spacing.md)) {
                    Text("Overall Score", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.sm))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceEvenly
                    ) {
                        ScorePill(label = "Confidence", score = rec.confidenceScore)
                        ScorePill(label = "Clarity", score = rec.clarityScore)
                        ScorePill(label = "Pacing", score = rec.pacingScore)
                        ScorePill(label = "Filler Words", score = rec.fillerWordsScore)
                    }
                }
            }

            // Transcript
            StandardCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding)
            ) {
                Column(modifier = Modifier.padding(Spacing.md)) {
                    Text("Transcript", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.sm))
                    Text(
                        text = rec.transcript,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }

            // Feedback
            StandardCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding)
            ) {
                Column(modifier = Modifier.padding(Spacing.md)) {
                    Text("Feedback", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.sm))
                    FeedbackItem(
                        icon = "✓",
                        title = "Strong opening",
                        description = "Your opening clearly framed the challenge."
                    )
                    FeedbackItem(
                        icon = "⚠",
                        title = "Filler words detected",
                        description = "${rec.fillerWordsCount} filler words - try pausing instead."
                    )
                    FeedbackItem(
                        icon = "⚠",
                        title = "Pacing could improve",
                        description = "${rec.wordsPerMinute.toInt()} WPM - aim for 140-160 for clarity."
                    )
                    FeedbackItem(
                        icon = "✓",
                        title = "Good structure",
                        description = "Clear problem → action → result flow."
                    )
                }
            }

            // Actions
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding),
                verticalArrangement = Arrangement.spacedBy(Spacing.sm)
            ) {
                PrimaryButton(onClick = { /* Share */ }) {
                    Text("Share Analysis", style = MaterialTheme.typography.labelLarge)
                }
                GhostButton(onClick = { /* Try again */ }) {
                    Text("Try Again", style = MaterialTheme.typography.labelLarge)
                }
            }
        }
    }
}

@Composable
fun ScorePill(label: String, score: Int) {
    Column(
        modifier = Modifier
            .weight(1f)
            .padding(Spacing.xs),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(text = "$score", style = MaterialTheme.typography.dataTextStyles.TabularHeadline, color = MaterialTheme.colorScheme.primary)
        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xs))
        Text(text = label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
    }
}

@Composable
fun FeedbackItem(icon: String, title: String, description: String) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = Spacing.sm),
        verticalArrangement = Arrangement.spacedBy(Spacing.xs)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = icon, fontSize = 20.sp)
            androidx.compose.foundation.layout.Spacer(Modifier.width(Spacing.sm))
            Column {
                Text(text = title, style = MaterialTheme.typography.labelMedium)
                Text(text = description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}