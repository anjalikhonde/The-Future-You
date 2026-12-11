package com.yash.futureyou.presentation.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.intl.LocaleList
import androidx.compose.ui.unit.sp

// =============================================================================
// FUTURE YOU TYPOGRAPHY SYSTEM
// Based on DESIGN.md: Inter only (400/500/600/700), tabular nums for data
// =============================================================================

// Font Family - Inter only (loaded from res/font/)
val InterFontFamily = FontFamily(
    Font(R.font.inter_regular, FontWeight.Normal),
    Font(R.font.inter_medium, FontWeight.Medium),
    Font(R.font.inter_semibold, FontWeight.SemiBold),
    Font(R.font.inter_bold, FontWeight.Bold),
)

// Font Family with tabular numerals for scores/durations
val InterTabularFontFamily = FontFamily(
    Font(R.font.inter_regular, FontWeight.Normal, fontFeatureSettings = "tnum"),
    Font(R.font.inter_medium, FontWeight.Medium, fontFeatureSettings = "tnum"),
    Font(R.font.inter_semibold, FontWeight.SemiBold, fontFeatureSettings = "tnum"),
    Font(R.font.inter_bold, FontWeight.Bold, fontFeatureSettings = "tnum"),
)

val FutureYouTypography = Typography(
    // --- Display (Large headlines) ---
    displayLarge = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 36.sp,
        lineHeight = 44.sp,
        letterSpacing = (-0.5).sp,
        localeList = LocaleList.Current
    ),
    displayMedium = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 36.sp,
        letterSpacing = 0.sp,
        localeList = LocaleList.Current
    ),
    displaySmall = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        letterSpacing = 0.sp,
        localeList = LocaleList.Current
    ),

    // --- Headline (Page/Section titles) ---
    headlineLarge = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 30.sp,
        lineHeight = 38.sp,
        letterSpacing = (-0.25).sp,
        localeList = LocaleList.Current
    ),
    headlineMedium = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        letterSpacing = 0.sp,
        localeList = LocaleList.Current
    ),
    headlineSmall = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.sp,
        localeList = LocaleList.Current
    ),

    // --- Title (Card titles, list items) ---
    titleLarge = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.sp,
        localeList = LocaleList.Current
    ),
    titleMedium = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.15.sp,
        localeList = LocaleList.Current
    ),
    titleSmall = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.1.sp,
        localeList = LocaleList.Current
    ),

    // --- Body (Main content) ---
    bodyLarge = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.5.sp,
        localeList = LocaleList.Current
    ),
    bodyMedium = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.25.sp,
        localeList = LocaleList.Current
    ),
    bodySmall = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.4.sp,
        localeList = LocaleList.Current
    ),

    // --- Label (Buttons, chips, tabs) ---
    labelLarge = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.1.sp,
        localeList = LocaleList.Current
    ),
    labelMedium = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.5.sp,
        localeList = LocaleList.Current
    ),
    labelSmall = TextStyle(
        fontFamily = InterFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.5.sp,
        localeList = LocaleList.Current
    ),

    // --- Custom: Tabular Numbers (for scores, durations, timestamps) ---
    // Not part of standard M3 typography but per DESIGN.md identity motif
    // Usage: Text(text = "87", style = MaterialTheme.typography.customTabularLarge)
    // We'll expose via extension in Theme.kt
)

// Custom text styles for data display (tabular numerals)
object DataTextStyles {
    // Large scores / timers (e.g., "87" on recording screen)
    val TabularDisplay = TextStyle(
        fontFamily = InterTabularFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 48.sp,
        lineHeight = 56.sp,
        letterSpacing = (-0.5).sp
    )

    // Medium metrics (e.g., "2:34" duration)
    val TabularHeadline = TextStyle(
        fontFamily = InterTabularFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        letterSpacing = 0.sp
    )

    // Small metrics / labels (e.g., "12:34 PM" timestamps)
    val TabularBody = TextStyle(
        fontFamily = InterTabularFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.25.sp
    )

    // Caption metrics (e.g., "3.2s avg pause")
    val TabularCaption = TextStyle(
        fontFamily = InterTabularFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.4.sp
    )
}