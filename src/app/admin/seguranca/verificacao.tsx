"use client"

import { useState } from "react"
import { signOut } from "next-auth/react"
import { buttonClass } from "@/lib/ui"
import { confirmarCadastro, iniciarCadastro, trocarAplicativo } from "./actions"

const CAMPO =
  "block w-full rounded-2xl border border-primary/20 bg-card/50 px-4 py-4 text-center font-medium tracking-[0.4em] text-base sm:text-sm outline-none transition-all focus:border-primary focus:ring-8 focus:ring-primary/10"

function CampoCodigo({ valor, aoMudar, id }: { valor: string; aoMudar: (v: string) => void; id: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        Código de 6 dígitos do aplicativo
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        value={valor}
        onChange={(e) => aoMudar(e.target.value.replace(/\D/g, ""))}
        className={CAMPO}
        placeholder="000000"
      />
    </div>
  )
}

export function VerificacaoDuasEtapas({ ativa }: { ativa: boolean }) {
  const [cadastro, setCadastro] = useState<{ qr: string; segredo: string; link: string } | null>(null)
  const [codigo, setCodigo] = useState("")
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)

  const comecar = async () => {
    setOcupado(true)
    setErro(null)
    const r = await iniciarCadastro()
    setOcupado(false)
    if ("erro" in r) setErro(r.erro)
    else setCadastro(r)
  }

  const ativar = async (e: React.FormEvent) => {
    e.preventDefault()
    setOcupado(true)
    setErro(null)
    const r = await confirmarCadastro(codigo)
    if ("erro" in r) {
      setOcupado(false)
      setErro(r.erro)
      return
    }
    setAviso("Verificação ativada. Entre de novo, agora com o código do aplicativo.")
    await signOut({ redirectTo: "/login?mfa=ativada" })
  }

  const trocar = async (e: React.FormEvent) => {
    e.preventDefault()
    setOcupado(true)
    setErro(null)
    const r = await trocarAplicativo(codigo)
    if ("erro" in r) {
      setOcupado(false)
      setErro(r.erro)
      return
    }
    setAviso("Aplicativo liberado. Entre de novo para cadastrar o celular novo.")
    await signOut({ redirectTo: "/login" })
  }

  const mensagens = (
    <>
      {erro && <p role="alert" className="text-sm font-medium text-[#A3343C] dark:text-[#F2A7AB]">{erro}</p>}
      {aviso && <p role="status" className="text-sm font-medium text-primary-ink">{aviso}</p>}
    </>
  )

  if (ativa) {
    return (
      <section className="glass-card space-y-6 rounded-[2rem] p-6 sm:p-8">
        <p className="text-base font-medium">A verificação em duas etapas está ativa na sua conta.</p>
        <form onSubmit={trocar} className="space-y-4 border-t border-primary/10 pt-6">
          <h2 className="font-serif text-2xl font-medium">Trocou de celular?</h2>
          <p className="text-sm font-light leading-relaxed text-muted">
            Digite o código atual do aplicativo antigo. No próximo login, você cadastra o celular novo. Se perdeu o celular, peça ao desenvolvedor para liberar o cadastro.
          </p>
          <CampoCodigo id="codigo-troca" valor={codigo} aoMudar={setCodigo} />
          {mensagens}
          <button type="submit" disabled={ocupado || codigo.length !== 6} className={buttonClass({ variant: "ghost", size: "lg", block: true })}>
            {ocupado ? "Conferindo..." : "Trocar o aplicativo"}
          </button>
        </form>
      </section>
    )
  }

  if (!cadastro) {
    return (
      <section className="glass-card space-y-6 rounded-[2rem] p-6 sm:p-8">
        <ol className="list-decimal space-y-3 pl-5 text-base font-light leading-relaxed">
          <li>Instale no celular um aplicativo autenticador: Google Authenticator, Microsoft Authenticator ou 1Password.</li>
          <li>Toque em “Começar” e leia o QR code com o aplicativo.</li>
          <li>Digite o código de 6 dígitos que aparecer para confirmar.</li>
        </ol>
        {mensagens}
        <button type="button" onClick={comecar} disabled={ocupado} className={buttonClass({ size: "lg", block: true })}>
          {ocupado ? "Gerando..." : "Começar"}
        </button>
      </section>
    )
  }

  return (
    <form onSubmit={ativar} className="glass-card space-y-6 rounded-[2rem] p-6 sm:p-8">
      <div className="space-y-4 text-center">
        <p className="text-base font-light">Leia este QR code com o aplicativo autenticador:</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- QR em data URL, gerado no servidor a cada cadastro */}
        <img src={cadastro.qr} alt="QR code para cadastrar a conta no aplicativo autenticador" width={240} height={240} className="mx-auto max-w-full rounded-2xl" />
        <a href={cadastro.link} className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.2em] text-primary-ink underline sm:hidden">
          Está neste celular? Abrir no aplicativo
        </a>
        <details className="text-left text-sm text-muted">
          <summary className="min-h-11 cursor-pointer py-3 font-medium">Não consegue ler o QR code?</summary>
          <p className="pb-2">No aplicativo, escolha “inserir chave” e digite:</p>
          <p className="select-all break-all rounded-xl bg-secondary/40 p-3 font-mono text-base tracking-wider text-foreground">{cadastro.segredo}</p>
        </details>
      </div>
      <CampoCodigo id="codigo-cadastro" valor={codigo} aoMudar={setCodigo} />
      {mensagens}
      <button type="submit" disabled={ocupado || codigo.length !== 6} className={buttonClass({ size: "lg", block: true })}>
        {ocupado ? "Conferindo..." : "Ativar"}
      </button>
    </form>
  )
}
