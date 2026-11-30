-- Alinha o banco ao schema que já estava no código e nunca tinha sido aplicado (30/11/2026).
-- Escrita à mão a partir do `prisma migrate diff`, para converter o tipo sem apagar a coluna.

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'PARTIAL');

-- AlterTable: texto -> enum, preservando os valores (o diff gerado apagava e recriava a coluna)
ALTER TABLE "TreatmentPlan" ALTER COLUMN "paymentStatus" DROP DEFAULT;
ALTER TABLE "TreatmentPlan" ALTER COLUMN "paymentStatus" TYPE "PaymentStatus" USING "paymentStatus"::"PaymentStatus";
ALTER TABLE "TreatmentPlan" ALTER COLUMN "paymentStatus" SET DEFAULT 'PENDING';

-- WhatsApp da paciente passa a ser único (o índice simples sai, entra o índice único)
DROP INDEX "Patient_whatsapp_idx";
CREATE UNIQUE INDEX "Patient_whatsapp_key" ON "Patient"("whatsapp");
