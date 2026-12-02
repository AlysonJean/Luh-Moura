-- Cadastro de pacientes: responsável legal de menor (LGPD, art. 14), inativação no lugar de exclusão
-- (prontuário não se apaga, Lei 13.787/2018) e forma de pagamento do plano. Só acrescenta colunas.

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "guardianCpf" TEXT,
ADD COLUMN     "guardianName" TEXT,
ADD COLUMN     "inactivatedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "TreatmentPlan" ADD COLUMN     "paymentType" "PaymentType";
