package com.yash.futureyou.presentation.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.height
import androidx.compose.material3.ProgressIndicator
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
import com.yash.futureyou.presentation.theme.StandardCard
import com.yash.futureyou.presentation.theme.MaterialTheme
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.weight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape

@Composable
fun OnboardingScreen(onComplete: () -> Unit) {
    var currentStep by remember { mutableStateOf(0) }
    val steps = OnboardingStep.values()

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(Spacing.md)
    ) {
        // Progress bar at top
        ProgressIndicator(
            progress = (currentStep + 1f) / steps.size,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = Spacing.screenPadding)
                .padding(top = Spacing.sm),
            color = MaterialTheme.colorScheme.primary,
            trackColor = MaterialTheme.colorScheme.surfaceContainerHighest
        )

        // Step content
        when (steps[currentStep]) {
            OnboardingStep.WELCOME -> WelcomeStep(onNext = { currentStep++ })
            OnboardingStep.ROLE_GOAL -> RoleGoalStep(onNext = { currentStep++ }, onBack = { currentStep-- })
            OnboardingStep.TOPICS -> TopicsStep(onNext = { currentStep++ }, onBack = { currentStep-- })
            OnboardingStep.STYLE -> StyleStep(onNext = { currentStep++ }, onBack = { currentStep-- })
            OnboardingStep.LANGUAGES -> LanguagesStep(onNext = { currentStep++ }, onBack = { currentStep-- })
            OnboardingStep.COMPLETION -> CompletionStep(onComplete = onComplete, onBack = { currentStep-- })
        }

        // Navigation buttons
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(Spacing.screenPadding),
            horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween
        ) {
            if (currentStep > 0) {
                GhostButton(onClick = { currentStep-- }) {
                    Text("Back", style = MaterialTheme.typography.labelLarge)
                }
            }

            if (currentStep < steps.lastIndex) {
                PrimaryButton(onClick = { currentStep++ }) {
                    Text("Continue", style = MaterialTheme.typography.labelLarge)
                }
            } else {
                PrimaryButton(onClick = onComplete) {
                    Text("Get Started", style = MaterialTheme.typography.labelLarge)
                }
            }
        }
    }
}

enum class OnboardingStep {
    WELCOME, ROLE_GOAL, TOPICS, STYLE, LANGUAGES, COMPLETION
}

@Composable
fun WelcomeStep(onNext: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(Spacing.screenPadding),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Placeholder for future coach illustration
        androidx.compose.foundation.layout.Box(
            modifier = Modifier.size(120.dp)
                .background(MaterialTheme.colorScheme.primaryContainer, RoundedCornerShape(60.dp))
        ) {
            Text(
                text = "🎤",
                fontSize = 60.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxSize().wrapContentSize(Alignment.Center)
            )
        }

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xl))

        Text(
            text = "Welcome to The Future You",
            style = MaterialTheme.typography.displaySmall,
            textAlign = TextAlign.Center
        )

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))

        Text(
            text = "Practice, improve, repeat. We'll craft short prompts you can actually speak. Takes 60–90s.",
            style = MaterialTheme.typography.bodyLarge,
            textAlign = TextAlign.Center,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
fun RoleGoalStep(onNext: () -> Unit, onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(Spacing.screenPadding),
        verticalArrangement = Arrangement.spacedBy(Spacing.lg)
    ) {
        Text("What describes you best?", style = MaterialTheme.typography.headlineMedium)
        SingleSelectCardGroup(
            options = listOf(
                "Student (school/college)",
                "Job seeker",
                "Competitive exam aspirant",
                "Public speaker / Presenter",
                "Content creator (YouTuber/vlogger)",
                "Professional (manager/sales)",
                "Personal development / journaler",
                "Other"
            ),
            selectedIndex = -1, // TODO: state
            onSelect = { }
        )

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))

        Text("What's your primary goal?", style = MaterialTheme.typography.headlineMedium)
        SingleSelectCardGroup(
            options = listOf(
                "Build confidence",
                "Improve clarity/pronunciation",
                "Ace interviews",
                "Prepare presentations",
                "Improve storytelling",
                "Daily journaling",
                "Reduce nervousness",
                "Other"
            ),
            selectedIndex = -1,
            onSelect = { }
        )
    }
}

@Composable
fun TopicsStep(onNext: () -> Unit, onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(Spacing.screenPadding),
        verticalArrangement = Arrangement.spacedBy(Spacing.lg)
    ) {
        Text("Pick 2–4 topics you'd like to practice", style = MaterialTheme.typography.headlineMedium)
        MultiSelectCardGroup(
            options = listOf(
                "Daily life / personal story",
                "Course / class topic",
                "Technical / project explanation",
                "Mock interview (HR)",
                "Mock technical interview",
                "Current affairs / opinion",
                "Elevator pitch / career summary",
                "Motivational / storytelling",
                "Product demo / sales pitch",
                "Random impromptu",
                "Custom topic"
            ),
            selectedIndices = emptySet(),
            onSelect = { }
        )
    }
}

@Composable
fun StyleStep(onNext: () -> Unit, onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(Spacing.screenPadding),
        verticalArrangement = Arrangement.spacedBy(Spacing.lg)
    ) {
        Text("How do you want to sound?", style = MaterialTheme.typography.headlineMedium)
        SingleSelectCardGroup(
            options = listOf(
                "Casual chat",
                "Clear & formal",
                "Warm & friendly",
                "Assertive & concise",
                "Storytelling / emotive"
            ),
            selectedIndex = -1,
            onSelect = { }
        )

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))

        Text("How comfortable are you on camera?", style = MaterialTheme.typography.headlineMedium)
        SingleSelectCardGroup(
            options = listOf(
                "Very comfortable",
                "Somewhat comfortable",
                "Shy / anxious"
            ),
            selectedIndex = -1,
            onSelect = { }
        )

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))

        Text("Typical recording length", style = MaterialTheme.typography.headlineMedium)
        SingleSelectCardGroup(
            options = listOf(
                "1 minute",
                "2 minutes",
                "3 minutes",
                "5+ minutes"
            ),
            selectedIndex = -1,
            onSelect = { }
        )
    }
}

@Composable
fun LanguagesStep(onNext: () -> Unit, onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(Spacing.screenPadding),
        verticalArrangement = Arrangement.spacedBy(Spacing.lg)
    ) {
        Text("Languages you speak", style = MaterialTheme.typography.headlineMedium)
        MultiSelectCardGroup(
            options = listOf(
                "English",
                "Hindi",
                "Marathi",
                "Other"
            ),
            selectedIndices = emptySet(),
            onSelect = { }
        )
    }
}

@Composable
fun CompletionStep(onComplete: () -> Unit, onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(Spacing.screenPadding),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        androidx.compose.foundation.layout.Box(
            modifier = Modifier.size(120.dp)
                .background(MaterialTheme.colorScheme.primary, RoundedCornerShape(60.dp))
        ) {
            Text(
                text = "✓",
                fontSize = 60.sp,
                color = MaterialTheme.colorScheme.onPrimary,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxSize().wrapContentSize(Alignment.Center)
            )
        }

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.xl))

        Text(
            text = "You're all set!",
            style = MaterialTheme.typography.displaySmall,
            textAlign = TextAlign.Center
        )

        androidx.compose.foundation.layout.Spacer(Modifier.height(Spacing.md))

        Text(
            text = "Your personalized prompts are ready. Let's do your first recording.",
            style = MaterialTheme.typography.bodyLarge,
            textAlign = TextAlign.Center,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

// Reusable card components for selection
@Composable
fun SingleSelectCardGroup(
    options: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(Spacing.sm)) {
        options.forEachIndexed { index, option ->
            StandardCard(
                modifier = Modifier.fillMaxWidth().padding(Spacing.screenPadding),
                onClick = { onSelect(index) }
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(Spacing.md),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(text = option, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
                    // Radio indicator
                    androidx.compose.foundation.layout.Box(
                        modifier = Modifier.size(24.dp)
                            .border(
                                width = 2.dp,
                                color = if (index == selectedIndex) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                shape = RoundedCornerShape(12.dp)
                            )
                    ) {
                        if (index == selectedIndex) {
                            androidx.compose.foundation.layout.Box(
                                modifier = Modifier.size(12.dp)
                                    .background(MaterialTheme.colorScheme.primary)
                                    .align(Alignment.Center)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun MultiSelectCardGroup(
    options: List<String>,
    selectedIndices: Set<Int>,
    onSelect: (Int) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(Spacing.sm)) {
        options.forEachIndexed { index, option ->
            val isSelected = index in selectedIndices
            StandardCard(
                modifier = Modifier.fillMaxWidth().padding(Spacing.screenPadding),
                onClick = { onSelect(index) }
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(Spacing.md),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = option,
                        style = MaterialTheme.typography.bodyLarge,
                        modifier = Modifier.weight(1f),
                        color = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                    )
                    // Checkbox indicator
                    androidx.compose.foundation.layout.Box(
                        modifier = Modifier.size(24.dp)
                            .border(
                                width = 2.dp,
                                color = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                shape = RoundedCornerShape(6.dp)
                            )
                    ) {
                        if (isSelected) {
                            Text(
                                text = "✓",
                                fontSize = 14.sp,
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.align(Alignment.Center)
                            )
                        }
                    }
                }
            }
        }
    }
}