import React from 'react';
import Link from 'next/link';
import { Package, AlertTriangle, CheckCircle2, TrendingUp, Users, Calendar, Plus, Camera, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogoutButton } from '@/components/logout-button';
import { Logo, LogoMark } from '@/components/logo';
import { db } from '@/lib/db';
import { requireStaff } from '@/lib/staff-guard';
import { diaDe, inicioDoDia, intervaloDoMes, somarDias } from '@/lib/gestao';

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Luh Moura Estética",
  description: "Procedimentos de estética avançada e acompanhamento exclusivo com Dra. Luh Moura.",
  openGraph: {
    title: "Admin | Luh Moura Estética",
    description: "Procedimentos de estética avançada e acompanhamento exclusivo com Dra. Luh Moura.",
  },
};



export const dynamic = 'force-dynamic';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function getStockStatus(stock: number, minThreshold: number): 'critical' | 'warning' | 'ok' {
  if (stock <= 0) return 'critical';
  if (stock <= minThreshold) return 'warning';
  return 'ok';
}

export default async function AdminDashboard() {
  await requireStaff();

  // Datas no horário de Brasília (a função roda em UTC)
  const hoje = diaDe(new Date());
  const mes = intervaloDoMes(hoje.slice(0, 7))!;

  const [patientCount, horariosHoje, recebidoMes, inventoryItems] = await Promise.all([
    db.patient.count({ where: { inactivatedAt: null } }),
    db.appointment.count({ where: { startsAt: { gte: inicioDoDia(hoje), lt: inicioDoDia(somarDias(hoje, 1)) }, status: { notIn: ['CANCELED'] } } }),
    db.payment.aggregate({ _sum: { amount: true }, where: { paidAt: { gte: mes.inicio, lt: mes.fim } } }),
    db.inventoryItem.findMany({
      include: { batches: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const stats = [
    { label: 'Pacientes ativas', value: String(patientCount), icon: Users, color: 'text-primary-ink', href: '/admin/pacientes' },
    { label: 'Horários hoje', value: String(horariosHoje), icon: Calendar, color: 'text-primary-ink', href: '/admin/agenda' },
    {
      label: 'Recebido no mês',
      value: currencyFormatter.format(Number(recebidoMes._sum.amount ?? 0)),
      icon: TrendingUp,
      color: 'text-primary-ink',
      href: '/admin/financeiro',
    },
  ];

  const inventoryStatus = inventoryItems
    .map((item) => {
      const stock = item.batches.reduce((sum, batch) => sum + batch.currentQuantity, 0);
      return {
        id: item.id,
        name: item.name,
        brand: item.brand,
        unit: item.unit,
        stock,
        status: getStockStatus(stock, item.minThreshold),
      };
    })
    .sort((a, b) => {
      const priority = { critical: 0, warning: 1, ok: 2 } as const;
      return priority[a.status] - priority[b.status];
    });

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Header Mobile-First */}
      {/* Monograma no celular (o horizontal ficaria abaixo do mínimo) e horizontal de 56px a partir de sm, com área de proteção */}
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border/50 bg-background/80 px-4 backdrop-blur-md sm:h-20 sm:px-8">
        <LogoMark className="h-11 sm:hidden" priority />
        <Logo className="hidden h-14 sm:inline-block" priority />
        <div className="flex items-center gap-2">
          {/* Atalhos do desktop; no celular, a barra de baixo */}
          <Link href="/admin/agenda" className="hidden min-h-11 items-center gap-2 rounded-full px-4 text-xs font-medium uppercase tracking-[0.2em] text-primary-ink hover:bg-secondary sm:inline-flex">
            <Calendar className="h-4 w-4" /> Agenda
          </Link>
          <Link href="/admin/seguranca" aria-label="Segurança" className="flex h-11 w-11 items-center justify-center rounded-full text-primary-ink hover:bg-secondary sm:hidden">
            <ShieldCheck className="h-5 w-5" />
          </Link>
          <Link href="/admin/pacientes" className="hidden min-h-11 items-center gap-2 rounded-full px-4 text-xs font-medium uppercase tracking-[0.2em] text-primary-ink hover:bg-secondary sm:inline-flex">
            <Users className="h-4 w-4" /> Pacientes
          </Link>
          <Link href="/admin/evolution" className="hidden min-h-11 items-center gap-2 rounded-full px-4 text-xs font-medium uppercase tracking-[0.2em] text-primary-ink hover:bg-secondary sm:inline-flex">
            <Camera className="h-4 w-4" /> Evolução
          </Link>
          <Link href="/admin/seguranca" className="hidden min-h-11 items-center gap-2 rounded-full px-4 text-xs font-medium uppercase tracking-[0.2em] text-primary-ink hover:bg-secondary sm:inline-flex">
            <ShieldCheck className="h-4 w-4" /> Segurança
          </Link>
          <ThemeToggle />
          <LogoutButton variant="icon" />
        </div>
      </header>

      <main className="p-4 pb-28 sm:p-8 max-w-7xl mx-auto space-y-8">
        {/* Atalhos: no celular, dois por linha, ao alcance do polegar */}
        <section aria-label="Atalhos" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Link href="/admin/pacientes/nova" className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-95">
            <Plus className="h-6 w-6" />
            <span className="text-sm font-medium">Nova paciente</span>
          </Link>
          <Link href="/admin/agenda" className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all active:scale-95">
            <Calendar className="h-6 w-6 text-primary-ink" />
            <span className="text-sm font-medium">Agenda</span>
          </Link>
          <Link href="/admin/pacientes" className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all active:scale-95">
            <Users className="h-6 w-6 text-primary-ink" />
            <span className="text-sm font-medium">Pacientes</span>
          </Link>
          <Link href="/admin/evolution" className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all active:scale-95">
            <Camera className="h-6 w-6 text-primary-ink" />
            <span className="text-sm font-medium">Evolução com foto</span>
          </Link>
          <Link href="/admin/estoque" className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all active:scale-95">
            <Package className="h-6 w-6 text-primary-ink" />
            <span className="text-sm font-medium">Estoque</span>
          </Link>
          <Link href="/admin/financeiro" className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all active:scale-95">
            <TrendingUp className="h-6 w-6 text-primary-ink" />
            <span className="text-sm font-medium">Financeiro</span>
          </Link>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <Link key={i} href={stat.href} className="flex items-center gap-4 rounded-2xl bg-card border border-border p-6 shadow-sm transition-colors hover:border-primary/50">
              <div className={`rounded-xl bg-secondary p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-medium">{stat.value}</p>
              </div>
            </Link>
          ))}
        </section>

        {/* Stock Semaphore - THE CORE FEATURE */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium flex items-center gap-2">
              <Package className="h-5 w-5 text-primary-ink" />
              Estoque
            </h2>
            <Link href="/admin/estoque" className="inline-flex min-h-11 items-center text-sm text-primary-ink underline">Ver estoque</Link>
          </div>

          {inventoryStatus.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-12">
              Nenhum item de estoque cadastrado ainda.
            </p>
          ) : (
            <div className="grid gap-4">
              {inventoryStatus.map((item) => (
                <Link href={`/admin/estoque/${item.id}`} key={item.id} className="group relative flex items-center justify-between overflow-hidden rounded-2xl bg-card border border-border p-4 shadow-sm transition-all hover:border-primary/50">
                  {/* Status Indicator Bar */}
                  <div className={`absolute left-0 top-0 h-full w-1.5 ${
                    item.status === 'critical' ? 'bg-red-500' :
                    item.status === 'warning' ? 'bg-yellow-500' :
                    'bg-emerald-500'
                  }`} />

                  <div className="pl-2">
                    <h3 className="font-medium">{item.name}</h3>
                    {item.brand && (
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">{item.brand}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`text-xl font-medium ${
                        item.status === 'critical' ? 'text-red-500' :
                        item.status === 'warning' ? 'text-yellow-500' :
                        'text-emerald-500'
                      }`}>
                        {item.stock}
                      </p>
                      <p className="text-xs font-medium text-muted-foreground uppercase">{item.unit}</p>
                    </div>

                    {item.status === 'critical' && <AlertTriangle className="h-5 w-5 text-red-500 animate-pulse" />}
                    {item.status === 'ok' && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Bottom Navigation for Mobile (One-Handed) */}
      <nav aria-label="Navegação do painel" className="fixed bottom-0 left-0 z-20 flex w-full justify-around border-t border-border bg-background/90 px-2 py-2 backdrop-blur-lg sm:hidden">
        <Link href="/admin" aria-current="page" className="flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 text-xs font-medium text-primary-ink">
          <LayoutDashboard className="h-6 w-6" /> Painel
        </Link>
        <Link href="/admin/agenda" className="flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground">
          <Calendar className="h-6 w-6" /> Agenda
        </Link>
        <Link href="/admin/pacientes" className="flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground">
          <Users className="h-6 w-6" /> Pacientes
        </Link>
        <Link href="/admin/evolution" className="flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground">
          <Camera className="h-6 w-6" /> Evolução
        </Link>
      </nav>
    </div>
  );
}
