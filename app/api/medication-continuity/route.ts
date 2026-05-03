import { NextRequest, NextResponse } from "next/server";
import { aiClient, AI_TEXT_MODEL } from "@/lib/ai";
import type { Language } from "@/types";

const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  ar: "Arabic",
  fr: "French",
  es: "Spanish",
  uk: "Ukrainian",
  sw: "Swahili",
};

// No auth required — accepts a drug name, returns publicly available
// pharmacological information. No patient data is exposed.
export async function POST(req: NextRequest) {
  const { medicationName, dosage, targetLang, locationContext } = await req.json();
  if (!medicationName) return NextResponse.json({ error: "medicationName required" }, { status: 400 });

  // When targetLang is provided (provider/QR view), return everything in that
  // one language. When absent (patient view), return phrases in all 5 languages.
  const singleLang = targetLang && targetLang !== "en" ? (targetLang as Language) : null;
  const langName = singleLang ? LANGUAGE_NAMES[singleLang] : null;

  const prompt = singleLang
    ? `Medication: ${medicationName}${dosage ? `\nDosage: ${dosage}` : ""}
Target language: ${langName}
Location context: ${locationContext || "Unknown"}

A healthcare provider who speaks ${langName} is viewing this patient's record. The drug may not be available locally.
Return ONLY valid JSON. Write dosageNotes, pharmacistPhrase, warning, and all labels in ${langName}. Generic drug names (INN) stay in Latin.
Highlight alternatives specific to ${locationContext || "the current region"}.

{
  "genericName": "WHO INN generic name (Latin)",
  "drugClass": "pharmacological class in ${langName}",
  "brandNames": [
    {"region": "Local / Current Location", "names": ["..."]},
    {"region": "Middle East", "names": ["..."]},
    {"region": "Europe", "names": ["..."]},
    {"region": "North Africa", "names": ["..."]},
    {"region": "Sub-Saharan Africa", "names": ["..."]},
    {"region": "South Asia", "names": ["..."]}
  ],
  "dosageNotes": "dosage equivalency / salt form notes in ${langName}",
  "pharmacistPhrase": "A single phrase in ${langName} the patient can show a pharmacist",
  "warning": "one-sentence safety note in ${langName}",
  "labels": {
    "genericName": "label for WHO Generic Name in ${langName}",
    "drugClass": "label for Drug Class in ${langName}",
    "brandNames": "label for Local Brand Equivalents in ${langName}",
    "dosageNotes": "label for Dosage Notes in ${langName}",
    "pharmacistPhrase": "label for Show This to a Pharmacist in ${langName}",
    "warning": "label for Note in ${langName}"
  }
}`
    : `Medication: ${medicationName}${dosage ? `\nDosage: ${dosage}` : ""}
Location context: ${locationContext || "Unknown"}

Provide medication continuity information. Return ONLY valid JSON:
Highlight alternatives specific to ${locationContext || "the current region"}.

{
  "genericName": "WHO INN generic name",
  "drugClass": "pharmacological class",
  "brandNames": [
    {"region": "Local / Current Location", "names": ["..."]},
    {"region": "Middle East", "names": ["..."]},
    {"region": "Europe", "names": ["..."]},
    {"region": "North Africa", "names": ["..."]},
    {"region": "Sub-Saharan Africa", "names": ["..."]},
    {"region": "South Asia", "names": ["..."]}
  ],
  "dosageNotes": "Important dosage equivalency / salt form notes",
  "pharmacistPhrases": [
    {"language": "English", "phrase": "I need [generic name] [dosage]. My doctor prescribed this for [condition]."},
    {"language": "Arabic", "phrase": "..."},
    {"language": "French", "phrase": "..."},
    {"language": "Spanish", "phrase": "..."},
    {"language": "Ukrainian", "phrase": "..."},
    {"language": "Swahili", "phrase": "..."}
  ],
  "warning": "One-sentence safety note about substitution"
}`;

  const response = await aiClient.chat.completions.create({
    model: AI_TEXT_MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: "system",
        content:
          "You are a clinical pharmacology assistant helping displaced persons find equivalent medications across countries. Provide accurate, conservative information.",
      },
      { role: "user", content: prompt },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("no json");
    const data = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ ...data, singleLang: !!singleLang });
  } catch {
    return NextResponse.json({ error: "Failed to get medication information" }, { status: 500 });
  }
}
