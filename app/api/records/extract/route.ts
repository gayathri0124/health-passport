import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { aiClient, AI_VISION_MODEL } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const maxSize = 10 * 1024 * 1024; // 10 MB
  if (file.size > maxSize) {
    return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const base64 = Buffer.from(bytes).toString("base64");
  const mimeType = file.type || "image/jpeg";

  const prompt = `You are a medical document reader. Extract health record information from this image (prescription, vaccination card, discharge summary, or lab result).

Return ONLY valid JSON with these fields (use null for anything not found):
{
  "type": "medication" | "vaccination" | "condition" | "allergy" | "visit",
  "title": "drug name, vaccine name, diagnosis, or allergy substance",
  "description": "brief clinical description of what is recorded",
  "severity": "mild" | "moderate" | "severe" | "life-threatening" | null,
  "dosage": "e.g. 500mg" | null,
  "frequency": "e.g. twice daily" | null,
  "vaccineName": "full vaccine name if vaccination" | null,
  "batchNumber": "lot/batch number if vaccination" | null,
  "boosterDue": "YYYY-MM-DD if booster date is shown" | null,
  "dateRecorded": "YYYY-MM-DD — the date on the document (required)",
  "recordedBy": "prescribing doctor or clinic name if shown" | null
}

If this is not a medical document, return: {"error": "Not a medical document"}`;

  try {
    const response = await aiClient.chat.completions.create({
      model: AI_VISION_MODEL,
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${base64}` },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
    });

    const text = response.choices[0]?.message?.content ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("no json");

    const extracted = JSON.parse(jsonMatch[0]);
    if (extracted.error) {
      return NextResponse.json({ error: extracted.error }, { status: 422 });
    }

    return NextResponse.json(extracted);
  } catch {
    return NextResponse.json(
      { error: "Could not extract information from this document" },
      { status: 500 }
    );
  }
}
