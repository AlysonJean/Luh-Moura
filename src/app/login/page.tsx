"use client";

import React, { Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/logo';
import { ACCESS_LINK_TTL_HOURS, clinicWhatsappUrl } from '@/lib/clinic';
import { buttonClass } from "@/lib/ui";

const REQUEST_ACCESS_URL = clinicWhatsappUrl('Olá! Gostaria de receber meu link de acesso ao portal.');

/*
 * O link de acesso traz o código depois do "#" (/login#token=...). Essa parte da URL nunca vai ao servidor: não
 * aparece nos logs da Vercel nem no Referer. É lida uma vez por carregamento da página, e o AutoLogin tira o código
 * da barra de endereço logo em seguida. O "?token=" antigo continua aceito, mas não é mais gerado.
 */
let tokenDoLink: string | null | undefined;
function lerTokenDoLink(): string | null {
  if (tokenDoLink === undefined) {
    tokenDoLink = /(?:^#|&)token=([A-Za-z0-9_-]+)/.exec(window.location.hash)?.[1] ?? null;
  }
  return tokenDoLink;
}
const semAssinatura = () => () => {};

function AutoLogin({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Tira o token da barra de endereço e do histórico assim que ele é lido.
    window.history.replaceState(null, '', '/login');

    signIn('credentials', { token, redirect: false }).then((result) => {
      if (cancelled) return;
      if (result?.error) {
        setError('Este link expirou ou já foi usado. Peça um novo à clínica pelo WhatsApp.');
      } else {
        router.replace('/portal');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  if (error) {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm font-medium text-[#A3343C] dark:text-[#F2A7AB]">{error}</p>
        <a
          href={REQUEST_ACCESS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass({ size: "lg", className: "w-full" })}
        >
          Pedir novo link
        </a>
        <button
          type="button"
          onClick={() => router.replace('/login')}
          className="text-xs font-medium uppercase tracking-widest text-primary-ink underline"
        >
          Voltar ao login
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <Loader2 className="h-8 w-8 text-primary-ink animate-spin" />
      <p className="text-sm font-medium text-muted">Entrando...</p>
    </div>
  );
}

function PatientLogin() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <div className="relative h-16 w-16 rounded-full overflow-hidden mx-auto mb-2 ring-4 ring-card shadow-lg shadow-primary/10">
          <Image src="/images/dra-avatar-1x1.webp" alt="Dra. Luh Moura, biomédica" fill sizes="64px" className="object-cover object-center" />
        </div>
        <h2 className="font-serif text-xl font-light">Bem-vinda</h2>
        <p className="text-xs text-muted font-light leading-relaxed">
          Seu acesso ao portal chega pelo WhatsApp, enviado pela clínica. Abra a mensagem e toque no link para entrar.
        </p>
      </div>

      <a
        href={REQUEST_ACCESS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass({ size: "lg", className: "w-full" })}
      >
        Pedir meu link pelo WhatsApp
      </a>

      <p className="text-center text-xs text-muted font-light leading-relaxed">
        Por segurança, cada link vale por {ACCESS_LINK_TTL_HOURS} horas e funciona uma única vez.
      </p>
    </div>
  );
}

const CAMPO_LOGIN =
  'block w-full rounded-2xl border border-primary/20 bg-card/50 px-4 py-4 text-base sm:text-sm text-center font-medium focus:border-primary focus:ring-8 focus:ring-primary/10 outline-none transition-all';

function StaffLogin({ mfaAtivada }: { mfaAtivada: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Segunda etapa: depois da senha certa, quem tem a verificação ativa digita o código do aplicativo
  const [etapa, setEtapa] = useState<'senha' | 'codigo'>('senha');
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn('credentials', {
      identifier: email,
      password,
      ...(etapa === 'codigo' ? { code: codigo } : {}),
      redirect: false,
    });

    setLoading(false);

    if (result?.code === 'mfa_required') {
      setEtapa('codigo');
    } else if (result?.code === 'mfa_invalid') {
      setCodigo('');
      setError('Código não confere ou já foi usado. Digite o código atual do aplicativo.');
    } else if (result?.error) {
      setEtapa('senha');
      setCodigo('');
      setError('E-mail ou senha inválidos.');
    } else {
      router.push('/admin');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="font-serif text-xl font-light">Acesso da Equipe</h2>
        <p className="text-xs text-muted font-medium">
          {etapa === 'senha'
            ? 'Entre com seu e-mail e senha cadastrados.'
            : 'Digite o código de 6 dígitos do aplicativo autenticador.'}
        </p>
      </div>

      {mfaAtivada && etapa === 'senha' && (
        <p role="status" className="text-center text-sm font-medium text-primary-ink">
          Verificação em duas etapas ativada. Entre de novo, agora com o código do aplicativo.
        </p>
      )}

      {etapa === 'senha' ? (
        <>
          <input
            type="email"
            autoComplete="username"
            aria-label="E-mail"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={CAMPO_LOGIN}
            required
          />

          <input
            type="password"
            autoComplete="current-password"
            aria-label="Senha"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={CAMPO_LOGIN}
            required
          />
        </>
      ) : (
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Código de 6 dígitos"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="000000"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
          className={`${CAMPO_LOGIN} tracking-[0.4em]`}
          autoFocus
          required
        />
      )}

      {error && <p role="alert" className="text-center text-xs font-medium text-[#A3343C] dark:text-[#F2A7AB]">{error}</p>}

      <button
        type="submit"
        disabled={loading || (etapa === 'codigo' && codigo.length !== 6)}
        className={buttonClass({ size: "lg", className: "w-full" })}
      >
        {loading ? 'Entrando...' : etapa === 'senha' ? 'Entrar' : 'Confirmar código'}
      </button>

      {etapa === 'codigo' && (
        <button
          type="button"
          onClick={() => { setEtapa('senha'); setCodigo(''); setError(null); }}
          className="mx-auto block min-h-11 text-xs font-medium uppercase tracking-widest text-primary-ink underline"
        >
          Voltar
        </button>
      )}
    </form>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const tokenDoHash = useSyncExternalStore(semAssinatura, lerTokenDoLink, () => null);
  const token = tokenDoHash ?? searchParams.get('token');
  const mfaAtivada = searchParams.get('mfa') === 'ativada';
  const [tab, setTab] = useState<'patient' | 'staff'>(mfaAtivada ? 'staff' : 'patient');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 mesh-bg relative overflow-hidden">
      <Image
        src="/images/auth-bg-texture.webp"
        alt=""
        fill
        priority
        className="object-cover opacity-70 dark:opacity-10 -z-10 pointer-events-none"
      />
      <svg className="hidden">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>

      {/* A partir de lg, tela dividida: o formulário e um painel decorativo ao lado. No celular e no tablet, só o formulário, como antes. */}
      <div className="w-full max-w-md lg:flex lg:max-w-5xl lg:items-center lg:justify-center lg:gap-16">
        <div className="w-full max-w-md space-y-8 rounded-[1.75rem] sm:rounded-[2.5rem] glass-card p-6 sm:p-10 shadow-2xl border-primary/10 animate-in fade-in zoom-in-95 duration-700">
          <div className="flex flex-col items-center text-center space-y-4">
            <Logo variant="vertical" className="h-36 lg:h-[180px]" priority />
          </div>

          {token ? (
            <AutoLogin token={token} />
          ) : (
            <>
              <div className="flex rounded-2xl bg-secondary/30 p-1">
                <button
                  type="button"
                  onClick={() => setTab('patient')}
                  className={`flex-1 min-h-11 rounded-xl py-2 text-xs font-medium uppercase tracking-widest transition-all ${
                    tab === 'patient' ? 'bg-card shadow-sm text-primary-ink' : 'text-muted'
                  }`}
                >
                  Paciente
                </button>
                <button
                  type="button"
                  onClick={() => setTab('staff')}
                  className={`flex-1 min-h-11 rounded-xl py-2 text-xs font-medium uppercase tracking-widest transition-all ${
                    tab === 'staff' ? 'bg-card shadow-sm text-primary-ink' : 'text-muted'
                  }`}
                >
                  Equipe
                </button>
              </div>

              {tab === 'patient' ? <PatientLogin /> : <StaffLogin mfaAtivada={mfaAtivada} />}
            </>
          )}

          <div className="pt-4 text-center border-t border-primary/5">
            <p className="text-xs text-muted uppercase tracking-[0.3em] font-medium">
              Acesso individual e protegido
            </p>
          </div>
        </div>

        {/* Painel decorativo (lg+). Sem priority: escondido abaixo de lg, o carregamento lento não baixa a imagem no celular. */}
        <figure className="hidden w-full max-w-md animate-in fade-in duration-700 lg:block xl:max-w-lg">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-2xl dark:ring-1 dark:ring-primary/25">
            <Image
              src="/images/pv-escultura-escura-4x5.webp"
              alt=""
              fill
              sizes="(min-width: 1280px) 512px, 448px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 text-xs text-muted">Ilustração criada com IA.</figcaption>
        </figure>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
