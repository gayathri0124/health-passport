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

export async function translateMedicalRecord(
  fields: { title: string; description: string },
  targetLang: Language
): Promise<{ title: string; description: string }> {
  if (targetLang === "en") return fields;

  const langName = LANGUAGE_NAMES[targetLang];

  const response = await aiClient.chat.completions.create({
    model: AI_TEXT_MODEL,
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `Translate this medical record into ${langName}. Keep drug names (INN/generic names like "Metformin", "Penicillin", "Lisinopril") in their original Latin form. Only translate the surrounding descriptive text. Return JSON only with keys "title" and "description".

Title: ${fields.title}
Description: ${fields.description}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fields;
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      title: parsed.title ?? fields.title,
      description: parsed.description ?? fields.description,
    };
  } catch {
    return fields;
  }
}

export async function translateEmergencyLabels(
  targetLang: Language
): Promise<{ doNotGive: string; criticalAllergy: string; bloodType: string; currentMedications: string }> {
  const fallback = {
    doNotGive: "DO NOT GIVE",
    criticalAllergy: "CRITICAL ALLERGY",
    bloodType: "BLOOD TYPE",
    currentMedications: "CURRENT MEDICATIONS",
  };

  if (targetLang === "en") return fallback;

  const langName = LANGUAGE_NAMES[targetLang];

  const response = await aiClient.chat.completions.create({
    model: AI_TEXT_MODEL,
    max_tokens: 256,
    messages: [
      {
        role: "user",
        content: `Translate these medical emergency labels into ${langName}. Return JSON only.

{"doNotGive":"DO NOT GIVE","criticalAllergy":"CRITICAL ALLERGY","bloodType":"BLOOD TYPE","currentMedications":"CURRENT MEDICATIONS"}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;
    return { ...fallback, ...JSON.parse(jsonMatch[0]) };
  } catch {
    return fallback;
  }
}
