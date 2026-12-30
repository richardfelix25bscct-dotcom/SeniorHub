package com.translia.dictionary.ui.screens.search

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.SearchOff
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SuggestionChip
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.translia.dictionary.di.AppContainer
import com.translia.dictionary.domain.model.DictionaryEntry
import com.translia.dictionary.domain.model.LanguageDirection
import com.translia.dictionary.domain.model.PartOfSpeech
import com.translia.dictionary.domain.util.SearchMatcher
import com.translia.dictionary.ui.components.BilingualSearchField
import com.translia.dictionary.ui.components.DirectionSelectorRow
import com.translia.dictionary.ui.components.EmptyStatePanel
import com.translia.dictionary.ui.components.PartOfSpeechBadge
import com.translia.dictionary.ui.components.PronouncePill

private val tamilSuggestions = listOf("வணக்கம்", "அன்பு", "அகராதி", "தண்ணீர்", "மழை", "நன்றி", "ஒன்றாக")
private val englishSuggestions = listOf("Hello", "Water", "Wisdom", "Rainbow", "Together", "Dictionary", "Kindness")

@Composable
fun SearchScreen(
    appContainer: AppContainer,
    defaultDirection: LanguageDirection,
    initialQuery: String,
    onOpenWord: (Int) -> Unit
) {
    val vm: SearchViewModel = viewModel(
        key = "search_${initialQuery}_$defaultDirection",
        factory = SearchViewModel.factory(
            repository = appContainer.dictionaryRepository,
            speechManager = appContainer.speechManager,
            initialDirection = defaultDirection,
            initialQuery = initialQuery
        )
    )
    val state by vm.uiState.collectAsStateWithLifecycle()

    val isTamilFirst = state.direction == LanguageDirection.TAMIL_TO_ENGLISH
    val posFilters = listOf(
        PartOfSpeech.NOUN,
        PartOfSpeech.VERB,
        PartOfSpeech.ADJECTIVE,
        PartOfSpeech.ADVERB,
        PartOfSpeech.PRONOUN,
        PartOfSpeech.PHRASE,
        PartOfSpeech.CONJUNCTION,
        PartOfSpeech.INTERJECTION,
        PartOfSpeech.NUMBER
    )

    val screenTitle = when (state.direction) {
        LanguageDirection.TAMIL_TO_ENGLISH -> "Tamil → English"
        LanguageDirection.ENGLISH_TO_TAMIL -> "English → Tamil"
        LanguageDirection.AUTO -> "TRANSLIA Dictionary"
    }
    val screenSubtitle = when (state.direction) {
        LanguageDirection.TAMIL_TO_ENGLISH -> "தமிழ் சொற்கள், உச்சரிப்பு & எடுத்துக்காட்டுகள்"
        LanguageDirection.ENGLISH_TO_TAMIL -> "English words, Tamil meanings & examples"
        LanguageDirection.AUTO -> "Search English, தமிழ், transliteration or meanings"
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Column {
                Text(
                    text = screenTitle,
                    style = MaterialTheme.typography.headlineMedium,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = screenSubtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            BilingualSearchField(
                query = state.query,
                onQueryChange = vm::onQueryChange,
                placeholder = if (isTamilFirst) {
                    "Type தமிழ் word or transliteration (e.g. anbu)…"
                } else {
                    "Search English, தமிழ் or transliteration…"
                }
            )
            DirectionSelectorRow(
                selected = state.direction,
                onSelect = vm::onDirectionChange
            )
        }

        // Alphabet Quick-Index Bar matching active direction (தமிழ் or A–Z)
        if (state.direction == LanguageDirection.ENGLISH_TO_TAMIL) {
            LazyRow(
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                item {
                    TamilIndexChip(
                        label = "All",
                        selected = state.selectedEnglishLetter == null,
                        onClick = { vm.onEnglishLetterSelected(null) }
                    )
                }
                items(SearchMatcher.quickEnglishLetters) { letter ->
                    TamilIndexChip(
                        label = letter,
                        selected = state.selectedEnglishLetter == letter,
                        onClick = { vm.onEnglishLetterSelected(letter) }
                    )
                }
            }
        } else {
            LazyRow(
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                item {
                    TamilIndexChip(
                        label = "All",
                        selected = state.selectedTamilLetter == null,
                        onClick = { vm.onTamilLetterSelected(null) }
                    )
                }
                items(SearchMatcher.quickTamilLetters) { letter ->
                    TamilIndexChip(
                        label = letter,
                        selected = state.selectedTamilLetter == letter,
                        onClick = { vm.onTamilLetterSelected(letter) }
                    )
                }
            }
        }

        // Part-of-Speech filter chips
        LazyRow(
            contentPadding = PaddingValues(horizontal = 20.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item {
                FilterChip(
                    selected = state.selectedPos == null,
                    onClick = { vm.onPosSelected(null) },
                    label = { Text("All types") },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = MaterialTheme.colorScheme.secondaryContainer,
                        selectedLabelColor = MaterialTheme.colorScheme.onSecondaryContainer
                    )
                )
            }
            items(posFilters) { pos ->
                FilterChip(
                    selected = state.selectedPos == pos,
                    onClick = { vm.onPosSelected(pos) },
                    label = { Text(pos.displayName) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = MaterialTheme.colorScheme.secondaryContainer,
                        selectedLabelColor = MaterialTheme.colorScheme.onSecondaryContainer
                    )
                )
            }
        }

        // Quick suggestions when query is empty
        if (state.query.isBlank() && state.selectedTamilLetter == null && state.selectedEnglishLetter == null) {
            val suggestions = if (isTamilFirst) tamilSuggestions else englishSuggestions
            LazyRow(
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(suggestions) { suggestion ->
                    SuggestionChip(
                        onClick = { vm.onQueryChange(suggestion) },
                        label = { Text(suggestion, style = MaterialTheme.typography.labelMedium) }
                    )
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            val statusLabel = buildString {
                append("${state.results.size} ")
                append(if (state.results.size == 1) "entry" else "entries")
                state.selectedTamilLetter?.let { append(" starting with '$it'") }
                state.selectedEnglishLetter?.let { append(" starting with '$it'") }
                if (state.query.isNotBlank()) {
                    append(" for \"${state.query.trim()}\"")
                } else if (state.selectedTamilLetter == null && state.selectedEnglishLetter == null) {
                    append(if (isTamilFirst) " (அ–வ)" else " (A–Z)")
                }
            }
            Text(
                text = statusLabel,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f)
            )
            if (state.query.isNotBlank() || state.selectedPos != null ||
                state.selectedTamilLetter != null || state.selectedEnglishLetter != null
            ) {
                TextButton(onClick = vm::clearFilters) {
                    Text("Reset", style = MaterialTheme.typography.labelMedium)
                }
            }
        }

        if (state.isLoading) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
            }
        } else if (state.results.isEmpty()) {
            EmptyStatePanel(
                icon = Icons.Rounded.SearchOff,
                title = "No matching words found",
                message = "Try searching in Tamil script (தமிழ்), English, or phonetic transliteration like \"agaraadhi\" or \"vanakkam\".",
                action = {
                    TextButton(onClick = vm::clearFilters) {
                        Text("Clear all filters")
                    }
                }
            )
        } else {
            LazyColumn(
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                items(state.results, key = { it.id }) { entry ->
                    RichDictionaryCard(
                        entry = entry,
                        tamilFirst = isTamilFirst,
                        onClick = { onOpenWord(entry.id) },
                        onToggleBookmark = { vm.toggleBookmark(entry.id) },
                        onSpeakTamil = { vm.speakTamil(entry) },
                        onSpeakEnglish = { vm.speakEnglish(entry) },
                        onSpeakExample = { ex -> vm.speakSentence(ex.tamil, ex.transliteration) },
                        onRelatedClick = { relatedWord ->
                            vm.openOrSearchRelatedWord(relatedWord, onFound = onOpenWord)
                        }
                    )
                }
                item { Spacer(modifier = Modifier.height(10.dp)) }
            }
        }
    }
}

@Composable
private fun TamilIndexChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(10.dp),
        color = if (selected) {
            MaterialTheme.colorScheme.primary
        } else {
            MaterialTheme.colorScheme.surface
        },
        border = if (selected) null else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelLarge,
            color = if (selected) {
                MaterialTheme.colorScheme.onPrimary
            } else {
                MaterialTheme.colorScheme.primary
            },
            modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp)
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun RichDictionaryCard(
    entry: DictionaryEntry,
    tamilFirst: Boolean,
    onClick: () -> Unit,
    onToggleBookmark: () -> Unit,
    onSpeakTamil: () -> Unit,
    onSpeakEnglish: () -> Unit,
    onSpeakExample: (com.translia.dictionary.domain.model.ExampleSentence) -> Unit,
    onRelatedClick: (String) -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            // Header row: badges + favourite toggle
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    PartOfSpeechBadge(pos = entry.partOfSpeech)
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.7f)
                    ) {
                        Text(
                            text = entry.category,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                        )
                    }
                }
                IconButton(onClick = onToggleBookmark, modifier = Modifier.size(34.dp)) {
                    Icon(
                        imageVector = if (entry.isBookmarked) {
                            Icons.Rounded.Favorite
                        } else {
                            Icons.Outlined.FavoriteBorder
                        },
                        contentDescription = if (entry.isBookmarked) "Remove favourite" else "Add to favourites",
                        tint = if (entry.isBookmarked) {
                            MaterialTheme.colorScheme.primary
                        } else {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        },
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            // Primary headword & direct translation
            if (tamilFirst) {
                Text(
                    text = entry.tamilWord,
                    style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = entry.englishWord,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurface
                )
            } else {
                Text(
                    text = entry.englishWord,
                    style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = entry.tamilWord,
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.primary
                )
            }

            // Pronunciation guide (transliteration + IPA)
            if (entry.transliteration.isNotBlank() || entry.ipa.isNotBlank()) {
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = listOf(entry.transliteration, entry.ipa)
                        .filter { it.isNotBlank() }
                        .joinToString("  •  "),
                    style = MaterialTheme.typography.bodySmall.copy(fontStyle = FontStyle.Italic),
                    color = MaterialTheme.colorScheme.secondary
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Audio pronunciation buttons
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PronouncePill(label = "தமிழ்", onClick = onSpeakTamil)
                PronouncePill(label = "English", onClick = onSpeakEnglish)
            }

            Spacer(modifier = Modifier.height(12.dp))

            // English meaning
            Text(
                text = entry.englishDefinition,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface
            )
            if (entry.tamilDefinition.isNotBlank()) {
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = entry.tamilDefinition,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }

            // Synonyms & Antonyms inline chips (clickable)
            if (entry.synonyms.isNotEmpty() || entry.antonyms.isNotEmpty()) {
                Spacer(modifier = Modifier.height(10.dp))
                if (entry.synonyms.isNotEmpty()) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "Syn:",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.tertiary,
                            modifier = Modifier.padding(top = 4.dp, end = 2.dp)
                        )
                        entry.synonyms.take(3).forEach { syn ->
                            Surface(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(50))
                                    .clickable { onRelatedClick(syn) },
                                shape = RoundedCornerShape(50),
                                color = MaterialTheme.colorScheme.tertiaryContainer
                            ) {
                                Text(
                                    text = syn,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onTertiaryContainer,
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
                if (entry.antonyms.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(6.dp))
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "Ant:",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.secondary,
                            modifier = Modifier.padding(top = 4.dp, end = 2.dp)
                        )
                        entry.antonyms.take(3).forEach { ant ->
                            Surface(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(50))
                                    .clickable { onRelatedClick(ant) },
                                shape = RoundedCornerShape(50),
                                color = MaterialTheme.colorScheme.secondaryContainer
                            ) {
                                Text(
                                    text = ant,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSecondaryContainer,
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
            }

            // Example sentence block right inside the dictionary card
            entry.examples.firstOrNull()?.let { example ->
                Spacer(modifier = Modifier.height(12.dp))
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                Spacer(modifier = Modifier.height(10.dp))
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.65f)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "EXAMPLE",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.secondary
                            )
                            Spacer(modifier = Modifier.height(3.dp))
                            Text(
                                text = example.tamil,
                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
                                color = MaterialTheme.colorScheme.primary
                            )
                            if (example.transliteration.isNotBlank()) {
                                Text(
                                    text = example.transliteration,
                                    style = MaterialTheme.typography.bodySmall.copy(fontStyle = FontStyle.Italic),
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = example.english,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        Spacer(modifier = Modifier.width(4.dp))
                        IconButton(
                            onClick = { onSpeakExample(example) },
                            modifier = Modifier.size(32.dp)
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Rounded.VolumeUp,
                                contentDescription = "Listen to example sentence",
                                tint = MaterialTheme.colorScheme.tertiary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
