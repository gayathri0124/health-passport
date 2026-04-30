import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const pinHash = await bcrypt.hash("1234", 10);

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
      pinHash,
    },
  });

  console.log(`Patient: ${patient.name} | ID: ${patient.id} | PIN: 1234`);

  await prisma.healthRecord.deleteMany({ where: { patientId: patient.id } });

  await prisma.healthRecord.createMany({
    data: [
      {
        patientId: patient.id, type: "allergy", title: "Penicillin",
        description: "Severe anaphylactic reaction — throat swelling, hives, respiratory distress. Requires immediate epinephrine.",
        severity: "life-threatening", dateRecorded: new Date("2019-06-10"),
        recordedBy: "Médecins Sans Frontières, Azraq Camp",
      },
      {
        patientId: patient.id, type: "allergy", title: "Sulfonamides",
        description: "Moderate rash and fever reaction. Avoid all sulfa drugs.",
        severity: "moderate", dateRecorded: new Date("2020-01-22"),
        recordedBy: "UNHCR Health Post",
      },
      {
        patientId: patient.id, type: "medication", title: "Metformin",
        description: "Type 2 Diabetes management. Take with food.", dosage: "500mg", frequency: "Twice daily",
        dateRecorded: new Date("2021-04-03"), recordedBy: "WHO Primary Health Clinic, Jordan",
      },
      {
        patientId: patient.id, type: "medication", title: "Lisinopril",
        description: "Hypertension control. Monitor blood pressure weekly.", dosage: "10mg", frequency: "Once daily",
        dateRecorded: new Date("2022-08-17"), recordedBy: "IRC Mobile Health Unit",
      },
      {
        patientId: patient.id, type: "condition", title: "Type 2 Diabetes Mellitus",
        description: "Diagnosed 2021. HbA1c: 7.2%. Diet-controlled with Metformin.",
        dateRecorded: new Date("2021-04-03"), recordedBy: "WHO Primary Health Clinic, Jordan",
      },
      {
        patientId: patient.id, type: "condition", title: "Hypertension",
        description: "Essential hypertension since 2022. BP target: <130/80 mmHg.",
        dateRecorded: new Date("2022-08-17"), recordedBy: "IRC Mobile Health Unit",
      },
      {
        patientId: patient.id, type: "vaccination", title: "COVID-19 Vaccine",
        description: "Pfizer-BioNTech BNT162b2 — 2 dose series complete.",
        vaccineName: "Comirnaty (Pfizer)", vaccineDate: new Date("2021-09-14"),
        batchNumber: "EW0150", dateRecorded: new Date("2021-09-14"),
        recordedBy: "UNICEF Vaccination Camp, Zaatari",
      },
      {
        patientId: patient.id, type: "vaccination", title: "Tetanus-Diphtheria (Td)",
        description: "Routine booster. Next booster due 2031.",
        vaccineName: "Td Booster", vaccineDate: new Date("2021-03-01"),
        boosterDue: new Date("2031-03-01"), batchNumber: "TD20210301",
        dateRecorded: new Date("2021-03-01"), recordedBy: "MSF Health Post",
      },
      {
        patientId: patient.id, type: "visit", title: "Diabetes Follow-up",
        description: "6-month review. HbA1c 7.2% stable. BP 128/78. Metformin maintained. Patient advised on dietary management.",
        dateRecorded: new Date("2024-10-05"), recordedBy: "IRC Health Clinic, Athens",
      },
    ],
  });

  console.log("Seed complete. 9 records created.");
  console.log("Demo login: ID=demo-patient-001, PIN=1234");
}

main().catch(console.error).finally(() => prisma.$disconnect());
