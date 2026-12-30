package com.translia.dictionary.data.local

import android.content.Context
import com.translia.dictionary.domain.model.ExampleSentence
import com.translia.dictionary.domain.model.PartOfSpeech
import org.json.JSONArray

data class SeedEntry(
    val englishWord: String,
    val tamilWord: String,
    val transliteration: String,
    val ipa: String,
    val partOfSpeech: PartOfSpeech,
    val category: String,
    val englishDefinition: String,
    val tamilDefinition: String,
    val examples: List<ExampleSentence>,
    val synonyms: List<String>,
    val antonyms: List<String>,
    val note: String
)

object DictionarySeedLoader {

    private val SEED_ASSET_FILES = listOf(
        "dictionary_seed.json",
        "dictionary_seed_extra.json"
    )

    fun load(context: Context): List<SeedEntry> {
        val entries = ArrayList<SeedEntry>()
        val seenKeys = HashSet<String>()

        SEED_ASSET_FILES.forEach { fileName ->
            val rawJson = context.assets.open(fileName).bufferedReader().use { it.readText() }
            val jsonArray = JSONArray(rawJson)

            for (i in 0 until jsonArray.length()) {
                val obj = jsonArray.getJSONObject(i)
                val enWord = obj.getString("en").trim()
                val taWord = obj.getString("ta").trim()
                val uniqueKey = "${enWord.lowercase()}|$taWord"
                if (!seenKeys.add(uniqueKey)) continue

                val examplesArray = obj.optJSONArray("examples") ?: JSONArray()
                val examples = ArrayList<ExampleSentence>(examplesArray.length())
                for (j in 0 until examplesArray.length()) {
                    val ex = examplesArray.getJSONObject(j)
                    examples.add(
                        ExampleSentence(
                            tamil = ex.optString("ta"),
                            transliteration = ex.optString("tr"),
                            english = ex.optString("en")
                        )
                    )
                }

                entries.add(
                    SeedEntry(
                        englishWord = enWord,
                        tamilWord = taWord,
                        transliteration = obj.optString("tr"),
                        ipa = obj.optString("ipa"),
                        partOfSpeech = PartOfSpeech.fromRaw(obj.optString("pos", "NOUN")),
                        category = obj.optString("cat", "General"),
                        englishDefinition = obj.optString("enDef"),
                        tamilDefinition = obj.optString("taDef"),
                        examples = examples,
                        synonyms = obj.optJSONArray("synonyms").toStringList(),
                        antonyms = obj.optJSONArray("antonyms").toStringList(),
                        note = obj.optString("note")
                    )
                )
            }
        }
        return entries
    }

    private fun JSONArray?.toStringList(): List<String> {
        if (this == null) return emptyList()
        val result = ArrayList<String>(length())
        for (i in 0 until length()) {
            val value = optString(i).trim()
            if (value.isNotEmpty()) result.add(value)
        }
        return result
    }
}
