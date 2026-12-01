-- Foto clínica passa a ficar no próprio banco (Neon, São Paulo), e não mais no Cloudinary (EUA).
-- Motivo: LGPD art. 33. O Cloudinary só guarda nos EUA, não tem região no Brasil e só assina DPA em plano pago;
-- a foto é dado de saúde (art. 11). No banco, ela fica com o resto do prontuário.
-- Quando esta migration foi escrita, MedicalRecord tinha 0 linhas. Mesmo assim, a trava abaixo impede apagar
-- "photoUrl" se alguma linha tiver foto: nesse caso, migre as fotos antes (prontuário não se apaga).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "MedicalRecord" WHERE "photoUrl" IS NOT NULL) THEN
    RAISE EXCEPTION 'Há registros com photoUrl. Migre essas fotos para "ClinicalPhoto" antes de apagar a coluna.';
  END IF;
END $$;

-- AlterTable
ALTER TABLE "MedicalRecord" DROP COLUMN "photoUrl";

-- CreateTable
CREATE TABLE "ClinicalPhoto" (
    "id" TEXT NOT NULL,
    "medicalRecordId" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClinicalPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalPhoto_medicalRecordId_key" ON "ClinicalPhoto"("medicalRecordId");

-- AddForeignKey
ALTER TABLE "ClinicalPhoto" ADD CONSTRAINT "ClinicalPhoto_medicalRecordId_fkey" FOREIGN KEY ("medicalRecordId") REFERENCES "MedicalRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- JPEG e WebP já vêm comprimidos: guardar fora da linha, sem tentar comprimir de novo.
ALTER TABLE "ClinicalPhoto" ALTER COLUMN "data" SET STORAGE EXTERNAL;
