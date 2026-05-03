-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_HealthRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "patientId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" TEXT,
    "dosage" TEXT,
    "frequency" TEXT,
    "vaccineName" TEXT,
    "vaccineDate" DATETIME,
    "batchNumber" TEXT,
    "boosterDue" DATETIME,
    "recordedBy" TEXT,
    "dateRecorded" DATETIME NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL DEFAULT 'self_reported',
    "confidence" TEXT NOT NULL DEFAULT 'unverified',
    "clinicName" TEXT,
    "verifiedAt" DATETIME,
    "verifiedByClinic" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HealthRecord_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_HealthRecord" ("batchNumber", "boosterDue", "createdAt", "dateRecorded", "description", "dosage", "frequency", "id", "isActive", "patientId", "recordedBy", "severity", "title", "type", "updatedAt", "vaccineDate", "vaccineName") SELECT "batchNumber", "boosterDue", "createdAt", "dateRecorded", "description", "dosage", "frequency", "id", "isActive", "patientId", "recordedBy", "severity", "title", "type", "updatedAt", "vaccineDate", "vaccineName" FROM "HealthRecord";
DROP TABLE "HealthRecord";
ALTER TABLE "new_HealthRecord" RENAME TO "HealthRecord";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
