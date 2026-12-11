package com.yash.futureyou.presentation.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Divider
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
import com.yash.futureyou.presentation.theme.DataTextStyles
import com.yash.futureyou.presentation.viewmodel.ProfileViewModel
import dagger.hilt.android.lifecycle.hiltViewModel
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.weight

@Composable
fun ProfileScreen(
    onClose: () -> Unit,
    viewModel: ProfileViewModel = hiltViewModel()
) {
    val profile by viewModel.profile.collectAsStateWithLifecycle()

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
                Text("Profile", style = MaterialTheme.typography.displaySmall)
                androidx.compose.material3.IconButton(onClick = onClose) {
                    androidx.compose.material.icons.filled.Close(
                        modifier = Modifier.size(24.dp),
                        tint = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        profile?.let { p ->
            // User info card
            StandardCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding)
            ) {
                Column(modifier = Modifier.padding(Spacing.md)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Avatar placeholder
                        Box(
                            modifier = Modifier.size(64.dp)
                                .background(MaterialTheme.colorScheme.primaryContainer, androidx.compose.foundation.shape.CircleShape)
                        ) {
                            Text(
                                text = p.displayName.take(2).uppercase(),
                                style = MaterialTheme.typography.dataTextStyles.TabularHeadline,
                                color = MaterialTheme.colorScheme.onPrimaryContainer,
                                modifier = Modifier
                                    .fillMaxSize()
                                    .wrapContentSize(Alignment.Center)
                            )
                        }
                        androidx.compose.foundation.layout.Spacer(Modifier.width(Spacing.md))
                        Column {
                            Text(p.displayName, style = MaterialTheme.typography.titleLarge)
                            Text(p.email, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }

            // Stats
            StandardCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding)
            ) {
                Column(modifier = Modifier.padding(Spacing.md)) {
                    Text("Your Stats", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceEvenly
                    ) {
                        StatColumn(label = "Recordings", value = p.totalRecordings.toString())
                        StatColumn(label = "Total Time", value = formatDuration(p.totalDurationSeconds))
                        StatColumn(label = "Streak", value = "${p.currentStreak} days")
                        StatColumn(label = "Avg Score", value = "84") // TODO: calculate
                    }
                }
            }

            // Settings
            StandardCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(Spacing.screenPadding)
            ) {
                Column(modifier = Modifier.padding(Spacing.md)) {
                    Text("Settings", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))
                    SettingsRow("Account", "Manage your account", "→")
                    Divider(color = MaterialTheme.colorScheme.outlineVariant)
                    SettingsRow("Notifications", "Reminders & updates", "→")
                    Divider(color = MaterialTheme.colorScheme.outlineVariant)
                    SettingsRow("Privacy", "Data & recording privacy", "→")
                    Divider(color = MaterialTheme.colorScheme.outlineVariant)
                    SettingsRow("Help & Feedback", "Contact support", "→")
                }
            }

            // Logout
            PrimaryButton(
                onClick = { /* Logout */ },
                modifier = Modifier.padding(Spacing.screenPadding)
            ) {
                Text("Log Out", style = MaterialTheme.typography.labelLarge)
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

@Composable
fun SettingsRow(title: String, subtitle: String, trailing: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = Spacing.sm),
        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(text = title, style = MaterialTheme.typography.bodyLarge)
            Text(text = subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Text(text = trailing, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}