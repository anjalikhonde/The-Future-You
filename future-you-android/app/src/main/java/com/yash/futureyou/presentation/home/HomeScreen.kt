package com.yash.futureyou.presentation.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yash.futureyou.presentation.theme.FutureYouTheme
import com.yash.futureyou.presentation.theme.PrimaryButton
import com.yash.futureyou.presentation.theme.Spacing
import com.yash.futureyou.presentation.theme.StandardCard
import com.yash.futureyou.presentation.theme.MaterialTheme
import com.yash.futureyou.presentation.viewmodel.HomeViewModel
import dagger.hilt.android.lifecycle.hiltViewModel
import androidx.compose.foundation.layout.Row

@Composable
fun HomeScreen(
    onRecordClick: () -> Unit,
    onRecordingClick: (String) -> Unit,
    viewModel: HomeViewModel = hiltViewModel()
) {
    val recordings by viewModel.recordings.collectAsStateWithLifecycle()
    val profile by viewModel.profile.collectAsStateWithLifecycle()
    val totalRecordings by viewModel.totalRecordings.collectAsStateWithLifecycle()
    val totalDuration by viewModel.totalDuration.collectAsStateWithLifecycle()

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
            Text(
                text = "The Future You",
                style = MaterialTheme.typography.displaySmall
            )
            androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xs))
            Text(
                text = profile?.displayName?.let { "Welcome back, $it" } ?: "Ready for your next reflection?",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        // Stats row
        StandardCard(
            modifier = Modifier
                .fillMaxWidth()
                .padding(Spacing.screenPadding)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.md),
                horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceEvenly
            ) {
                StatColumn(label = "Recordings", value = totalRecordings.toString())
                StatColumn(label = "Total Time", value = viewModel.formatDuration(totalDuration))
                StatColumn(label = "Streak", value = "${profile?.currentStreak ?: 0} days")
            }
        }

        // Primary CTA
        PrimaryButton(
            onClick = onRecordClick,
            modifier = Modifier.padding(Spacing.screenPadding)
        ) {
            Text("Record New Reflection", style = MaterialTheme.typography.labelLarge)
        }

        // Recent recordings section
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = Spacing.screenPadding),
            verticalArrangement = Arrangement.spacedBy(Spacing.sm)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween
            ) {
                Text("Recent Recordings", style = MaterialTheme.typography.headlineSmall)
                GhostButton(onClick = { /* View all */ }) {
                    Text("View all", style = MaterialTheme.typography.labelMedium)
                }
            }

            if (recordings.isEmpty()) {
                StandardCard(
                    modifier = Modifier.fillMaxWidth().padding(Spacing.screenPadding)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(Spacing.xl),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("No recordings yet", style = MaterialTheme.typography.titleMedium)
                        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.sm))
                        Text("Start your first reflection to see it here", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(Spacing.sm)
                ) {
                    items(recordings) { recording ->
                        RecordingCard(
                            title = recording.prompt.take(40) + "...",
                            date = recording.createdAt.toString().split(" ").take(2).joinToString(" "),
                            duration = formatDuration(recording.durationSeconds.toLong()),
                            score = recording.overallScore,
                            onClick = { onRecordingClick(recording.id) }
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun RecordingCard(
    title: String,
    date: String,
    duration: String,
    score: Int,
    onClick: () -> Unit
) {
    StandardCard(
        modifier = Modifier.fillMaxWidth().padding(Spacing.screenPadding),
        onClick = onClick
    ) {
        Column(modifier = Modifier.padding(Spacing.md)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween
            ) {
                Column {
                    Text(text = title, style = MaterialTheme.typography.titleMedium)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xs))
                    Text(text = date, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Column(
                    horizontalAlignment = Alignment.End,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(text = duration, style = MaterialTheme.typography.dataTextStyles.TabularBody)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xs))
                    Text(text = "$score", style = MaterialTheme.typography.dataTextStyles.TabularHeadline, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
    }
}

@Composable
fun StatColumn(label: String, value: String) {
    Column(
        modifier = Modifier.weight(1f),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(text = value, style = MaterialTheme.typography.dataTextStyles.TabularHeadline, color = MaterialTheme.colorScheme.primary)
        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xs))
        Text(text = label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
    }
}

fun formatDuration(seconds: Long): String {
    val hours = seconds / 3600
    val minutes = (seconds % 3600) / 60
    return if (hours > 0) "${hours}h ${minutes}m" else "${minutes}m"
}