import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();

  if (!session || !session.providerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch all active health records with organization context
    const records = await prisma.healthRecord.findMany({
      where: { isActive: true },
      include: {
        organization: {
          select: {
            name: true,
            type: true,
            country: true,
          },
        },
      },
    });

    // --- ANONYMIZATION & AGGREGATION LOGIC ---

    // Generic aggregator with privacy threshold (>= 5)
    const aggregate = (
      type: string, 
      groupByField: "title" | "vaccineName" = "title"
    ) => {
      const counts: Record<string, { count: number; locations: Set<string> }> = {};
      
      records
        .filter((r) => r.type === type)
        .forEach((r) => {
          const key = (r[groupByField] as string) || "Unknown";
          if (!counts[key]) {
            counts[key] = { count: 0, locations: new Set() };
          }
          counts[key].count += 1;
          if (r.organization?.name) {
            counts[key].locations.add(r.organization.name);
          }
        });

      return Object.entries(counts)
        .filter(([_, data]) => data.count >= 5) // Privacy Threshold
        .map(([name, data]) => ({
          name,
          count: data.count,
          locations: Array.from(data.locations),
        }))
        .sort((a, b) => b.count - a.count);
    };

    // 2. Symptom Trends (Outbreak detection)
    const symptoms = aggregate("symptom");

    // 3. Vaccination Gaps (aggregated coverage)
    const vaccinations = aggregate("vaccination", "vaccineName");

    // 4. Medication Demand (Stock prediction)
    const medications = aggregate("medication");

    // 5. Chronic Disease Trends
    const conditions = aggregate("condition");

    // 6. Camp-level Stats (Aggregated by Organization)
    const campStats: Record<string, { total: number; symptoms: Record<string, number> }> = {};
    records.forEach((r) => {
      if (!r.organization?.name) return;
      const camp = r.organization.name;
      if (!campStats[camp]) {
        campStats[camp] = { total: 0, symptoms: {} };
      }
      campStats[camp].total += 1;
      
      if (r.type === "symptom") {
        campStats[camp].symptoms[r.title] = (campStats[camp].symptoms[r.title] || 0) + 1;
      }
    });

    const anonymizedCampStats = Object.entries(campStats)
      .map(([name, data]) => ({
        name,
        totalRecords: data.total,
        topSymptoms: Object.entries(data.symptoms)
          .filter(([_, count]) => count >= 5) // Privacy Threshold
          .map(([symptom, count]) => ({ symptom, count }))
          .sort((a, b) => b.count - a.count),
      }))
      .filter(camp => camp.totalRecords >= 5); // Privacy Threshold

    // 7. Alert Generation
    interface Alert {
      type: string;
      severity: string;
      message: string;
    }
    const alerts: Alert[] = [];
    
    // Alert for rapid symptom spikes (simple logic for now)
    symptoms.forEach(s => {
      if (s.count > 15) {
        alerts.push({
          type: "OUTBREAK_RISK",
          severity: "high",
          message: `High frequency of ${s.name} detected across ${s.locations.length} locations.`,
        });
      }
    });

    // Alert for medication demand
    medications.forEach(m => {
      if (m.count > 10) {
        alerts.push({
          type: "SUPPLY_RISK",
          severity: "medium",
          message: `Rising demand for ${m.name}. Stock monitoring recommended.`,
        });
      }
    });

    return NextResponse.json({
      summary: {
        totalRecords: records.length,
        lastUpdated: new Date().toISOString(),
      },
      symptoms,
      vaccinations,
      medications,
      conditions,
      campStats: anonymizedCampStats,
      alerts,
    });

  } catch (error) {
    console.error("Analytics Error:", error);
    return NextResponse.json({ error: "Failed to generate analytics" }, { status: 500 });
  }
}
