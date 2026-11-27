"use client";

import React, { Suspense, useEffect, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { LogoMark } from '@/components/logo';
import { ACCESS_LINK_TTL_HOURS, clinicWhatsappUrl } from '@/lib/clinic';

const REQUEST_ACCESS_URL = clinicWhatsappUrl('Olá! Gostaria de receber meu link de acesso ao portal.');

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
        <p className="text-sm font-bold text-red-500">{error}</p>
        <a
          href={REQUEST_ACCESS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#25D366] py-4 px-4 text-xs font-medium uppercase tracking-[0.3em] text-white transition-all active:scale-[0.98]"
        >
          Pedir novo link
        </a>
        <button
          type="button"
          onClick={() => router.replace('/login')}
          className="text-xs font-medium uppercase tracking-widest text-primary underline"
        >
          Voltar ao login
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <Loader2 className="h-8 w-8 text-primary animate-spin" />
      <p className="text-sm font-bold text-muted">Entrando...</p>
    </div>
  );
}

function PatientLogin() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <div className="relative h-16 w-16 rounded-full overflow-hidden mx-auto mb-2 ring-4 ring-white shadow-lg shadow-primary/10">
          <Image src="/images/dra-login.webp" alt="Dra. Luh Moura" fill sizes="64px" className="object-cover object-top" />
        </div>
        <h2 className="text-xl font-medium tracking-tight">Bem-vinda</h2>
        <p className="text-xs text-muted font-medium leading-relaxed">
          Seu acesso ao portal chega pelo WhatsApp, enviado pela clínica. Abra a mensagem e toque no link para entrar.
        </p>
      </div>

      <a
        href={REQUEST_ACCESS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#25D366] py-5 px-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-2xl shadow-[#25D366]/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
      >
        Pedir meu link pelo WhatsApp
      </a>

      <p className="text-center text-[10px] text-muted font-medium leading-relaxed">
        Por segurança, cada link vale por {ACCESS_LINK_TTL_HOURS} horas e funciona uma única vez.
      </p>
    </div>
  );
}

function StaffLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn('credentials', {
      identifier: email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError('E-mail ou senha inválidos.');
    } else {
      router.push('/admin');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-xl font-medium tracking-tight">Acesso da Equipe</h2>
        <p className="text-xs text-muted font-medium">Entre com seu e-mail e senha cadastrados.</p>
      </div>

      <input
        type="email"
        placeholder="seu@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="block w-full rounded-2xl border border-primary/20 bg-white/50 px-4 py-4 text-sm text-center font-bold focus:border-primary focus:ring-8 focus:ring-primary/10 outline-none transition-all"
        required
      />

      <input
        type="password"
        placeholder="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="block w-full rounded-2xl border border-primary/20 bg-white/50 px-4 py-4 text-sm text-center font-bold focus:border-primary focus:ring-8 focus:ring-primary/10 outline-none transition-all"
        required
      />

      {error && <p className="text-center text-xs font-bold text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-foreground py-5 px-4 text-xs font-medium uppercase tracking-[0.3em] text-background shadow-2xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
      >
        {loading ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [tab, setTab] = useState<'patient' | 'staff'>('patient');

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

      <div className="w-full max-w-md space-y-10 rounded-[2.5rem] glass-card p-10 shadow-2xl border-primary/10 animate-in fade-in zoom-in-95 duration-700">
        <div className="flex flex-col items-center text-center space-y-4">
          <LogoMark className="h-16 w-16 sda-float" />
          <div className="flex flex-col items-center gap-2">
            <span className="relative inline-block h-9 aspect-[1400/242]">
              <Image src="/brand/logo-wordmark.png" alt="Luh Moura" fill sizes="240px" className="object-contain logo-shadow" priority />
            </span>
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.4em] font-medium">Estética Avançada</p>
          </div>
        </div>

        {token ? (
          <AutoLogin token={token} />
        ) : (
          <>
            <div className="flex rounded-2xl bg-secondary/30 p-1">
              <button
                type="button"
                onClick={() => setTab('patient')}
                className={`flex-1 rounded-xl py-2 text-[10px] font-medium uppercase tracking-widest transition-all ${
                  tab === 'patient' ? 'bg-white shadow-sm text-primary' : 'text-muted'
                }`}
              >
                Paciente
              </button>
              <button
                type="button"
                onClick={() => setTab('staff')}
                className={`flex-1 rounded-xl py-2 text-[10px] font-medium uppercase tracking-widest transition-all ${
                  tab === 'staff' ? 'bg-white shadow-sm text-primary' : 'text-muted'
                }`}
              >
                Equipe
              </button>
            </div>

            {tab === 'patient' ? <PatientLogin /> : <StaffLogin />}
          </>
        )}

        <div className="pt-4 text-center border-t border-primary/5">
          <p className="text-[9px] text-muted opacity-60 uppercase tracking-[0.3em] font-medium">
            Privacidade Garantida & LGPD Compliant
          </p>
        </div>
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
