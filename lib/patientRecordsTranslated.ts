import { prisma } from "@/lib/db";
import { translateMedicalRecord } from "@/lib/translate";
import type { Language } from "@/types";

export async function loadActiveRecordsTranslated(patientId: string, targetLang: Language) {
  console.log(`Loading records for patient: ${patientId}, targetLang: ${targetLang}`);
  const records = await prisma.healthRecord.findMany({
    where: { patientId, isActive: true },
    orderBy: { dateRecorded: "desc" },
    include: { 
      provider: true,
      organization: true,
      verifiedByProvider: {
        include: { organization: true }
      }
    },
  });

  console.log(`Found ${records.length} records for patient ${patientId}`);

  return Promise.all(
    records.map(async (record) => {
      try {
        const translated = await translateMedicalRecord(
          { title: record.title, description: record.description },
          targetLang
        );
        return { ...record, title: translated.title, description: translated.description };
      } catch (e) {
        console.error(`Translation error for record ${record.id}:`, e);
        return record; // Return untranslated on error
      }
    })
  );
}
