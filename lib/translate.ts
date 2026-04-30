import Anthropic from "@anthropic-ai/sdk";
import type { Language } from "@/types";

const client = new Anthropic();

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

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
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

  const content = message.content[0];
  if (content.type !== "text") return fields;

  try {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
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
  if (targetLang === "en") {
    return {
      doNotGive: "DO NOT GIVE",
      criticalAllergy: "CRITICAL ALLERGY",
      bloodType: "BLOOD TYPE",
      currentMedications: "CURRENT MEDICATIONS",
    };
  }

  const langName = LANGUAGE_NAMES[targetLang];

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 256,
    messages: [
      {
        role: "user",
        content: `Translate these medical emergency labels into ${langName}. Return JSON only.

{"doNotGive":"DO NOT GIVE","criticalAllergy":"CRITICAL ALLERGY","bloodType":"BLOOD TYPE","currentMedications":"CURRENT MEDICATIONS"}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return { doNotGive: "DO NOT GIVE", criticalAllergy: "CRITICAL ALLERGY", bloodType: "BLOOD TYPE", currentMedications: "CURRENT MEDICATIONS" };
  }

  try {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("no json");
    return JSON.parse(jsonMatch[0]);
  } catch {
    return { doNotGive: "DO NOT GIVE", criticalAllergy: "CRITICAL ALLERGY", bloodType: "BLOOD TYPE", currentMedications: "CURRENT MEDICATIONS" };
  }
}
