import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const pinHash = await bcrypt.hash("1234", 10);

  // 1. Create Demo Patient
  const patient = await prisma.patient.upsert({
    where: { id: "demo-patient-001" },
    update: {},
    create: {
      id: "demo-patient-001",
      name: "Amira Hassan",
      dateOfBirth: new Date("1988-03-15"),
      nationality: "Syrian",
      bloodType: "O+",
      languagePreference: "ar",
      unhcrNumber: "SYR-2019-00341",
      pinHash,
    },
  });

  console.log(`Patient: ${patient.name} | ID: ${patient.id} | PIN: 1234`);

  // 2. Create Organizations
  const hopeClinic = await prisma.organization.upsert({
    where: { id: "hope-clinic-001" },
    update: { isVerified: true },
    create: {
      id: "hope-clinic-001",
      name: "Hope Refugee Clinic",
      type: "CLINIC",
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  const msf = await prisma.organization.upsert({
    where: { id: "msf-intl-001" },
    update: { isVerified: true },
    create: {
      id: "msf-intl-001",
      name: "Médecins Sans Frontières",
      type: "NGO",
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  const gnecOrg = await prisma.organization.upsert({
    where: { id: "gnec-health-001" },
    update: { isVerified: true },
    create: {
      id: "gnec-health-001",
      name: "GNEC Health",
      type: "NGO",
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  console.log("Organizations created.");

  // 3. Create Staff
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const drSarahPasswordHash = await bcrypt.hash("Sarah@123", 10);

  const admin = await prisma.provider.upsert({
    where: { email: "admin@123" },
    update: { passwordHash: adminPasswordHash, role: "ORG_ADMIN" },
    create: {
      name: "Clinic Administrator",
      email: "admin@123",
      passwordHash: adminPasswordHash,
      organizationId: hopeClinic.id,
      role: "ORG_ADMIN",
    },
  });

  const drSarah = await prisma.provider.upsert({
    where: { email: "sarah@hope.org" },
    update: { passwordHash: drSarahPasswordHash, role: "STAFF" },
    create: {
      name: "Dr. Sarah",
      email: "sarah@hope.org",
      passwordHash: drSarahPasswordHash,
      organizationId: hopeClinic.id,
      role: "STAFF",
    },
  });

  console.log(`Clinic Admin: ${admin.email} | Password: Admin@123`);
  console.log(`Dr. Sarah: ${drSarah.email} | Password: Sarah@123`);

  // 4. Create Records
  await prisma.healthRecord.deleteMany({}); // Clear for fresh analytics demo

  // Add individual records for Amira
  await prisma.healthRecord.createMany({
    data: [
      {
        patientId: patient.id, type: "allergy", title: "Penicillin",
        description: "Severe anaphylactic reaction — throat swelling, hives, respiratory distress.",
        severity: "life-threatening", dateRecorded: new Date("2019-06-10"),
        recordedBy: "Dr. Yusuf Al-Rashid", organizationId: msf.id,
        source: "provider", confidence: "verified",
      },
      {
        patientId: patient.id, type: "medication", title: "Metformin",
        description: "Type 2 Diabetes management. Take with food.", dosage: "500mg", frequency: "Twice daily",
        dateRecorded: new Date("2021-04-03"), recordedBy: "Dr. Sarah", organizationId: hopeClinic.id,
        source: "provider", confidence: "verified",
      },
    ],
  });

  // 5. Create Mock Analytics Data (Privacy Threshold >= 5)
  console.log("Generating analytics mock data...");
  
  const analyticsRecords = [];

  // Outbreak: 12 cases of "Respiratory Infection" at Hope Clinic
  for (let i = 0; i < 12; i++) {
    analyticsRecords.push({
      patientId: patient.id, // Using same patient for simplicity in mock, normally separate
      type: "symptom",
      title: "Respiratory Infection",
      description: "Persistent cough and fever.",
      dateRecorded: new Date(),
      organizationId: hopeClinic.id,
      source: "provider",
      confidence: "verified",
    });
  }

  // Demand: 8 cases of "Insulin" at MSF
  for (let i = 0; i < 8; i++) {
    analyticsRecords.push({
      patientId: patient.id,
      type: "medication",
      title: "Insulin",
      description: "Diabetes management",
      dosage: "10 units",
      frequency: "Daily",
      dateRecorded: new Date(),
      organizationId: msf.id,
      source: "provider",
      confidence: "verified",
    });
  }

  // Trend: 6 cases of "Hypertension" at Hope Clinic
  for (let i = 0; i < 6; i++) {
    analyticsRecords.push({
      patientId: patient.id,
      type: "condition",
      title: "Hypertension",
      description: "High blood pressure",
      dateRecorded: new Date(),
      organizationId: hopeClinic.id,
      source: "provider",
      confidence: "verified",
    });
  }

  // Vaccinations: 10 cases of "Polio"
  for (let i = 0; i < 10; i++) {
    analyticsRecords.push({
      patientId: patient.id,
      type: "vaccination",
      title: "Polio Vaccine",
      vaccineName: "OPV",
      description: "Oral Polio Vaccine",
      dateRecorded: new Date(),
      organizationId: msf.id,
      source: "provider",
      confidence: "verified",
    });
  }

  await prisma.healthRecord.createMany({ data: analyticsRecords });

  console.log("Seed complete.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
