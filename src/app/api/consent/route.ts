import { NextResponse } from "next/server"

/*
 * Aceite do termo de consentimento DESATIVADO.
 * O termo anterior era um rascunho (procedimento fixo de toxina botulínica e texto provisório), e um aceite nele
 * não vale como consentimento esclarecido. A rota volta quando houver um termo por procedimento aprovado pela
 * responsável técnica e pelo jurídico, com nova TERM_VERSION. Enquanto isso, nenhum aceite é gravado.
 */
export async function POST() {
  return NextResponse.json(
    { error: "O termo de consentimento está em atualização." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  )
}
