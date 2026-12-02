-- Agenda (Appointment), pagamentos registrados (Payment) e status "faltou" (NO_SHOW).
-- A forma de pagamento sai do plano e passa a ficar em cada pagamento. A coluna "paymentType" do plano foi criada
-- na migration anterior e não tinha dados; a trava abaixo impede apagar se alguma linha tiver valor.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "TreatmentPlan" WHERE "paymentType" IS NOT NULL) THEN
    RAISE EXCEPTION 'Há planos com paymentType. Registre esses valores como pagamentos (Payment) antes de apagar a coluna.';
  END IF;
END $$;

-- CreateEnum
CREATE TYPE "AppointmentLocation" AS ENUM ('CLINIC', 'HOME');

-- AlterEnum
ALTER TYPE "AppointmentStatus" ADD VALUE 'NO_SHOW';

-- AlterTable
ALTER TABLE "TreatmentPlan" DROP COLUMN "paymentType";

-- CreateTable
CREATE TABLE "Appointment" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "durationMin" INTEGER NOT NULL DEFAULT 60,
    "service" TEXT NOT NULL,
    "location" "AppointmentLocation" NOT NULL DEFAULT 'CLINIC',
    "status" "AppointmentStatus" NOT NULL DEFAULT 'SCHEDULED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "treatmentPlanId" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL,
    "method" "PaymentType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Appointment_startsAt_idx" ON "Appointment"("startsAt");

-- CreateIndex
CREATE INDEX "Appointment_patientId_idx" ON "Appointment"("patientId");

-- CreateIndex
CREATE INDEX "Payment_treatmentPlanId_idx" ON "Payment"("treatmentPlanId");

-- CreateIndex
CREATE INDEX "Payment_paidAt_idx" ON "Payment"("paidAt");

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "TreatmentPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
