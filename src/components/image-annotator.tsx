"use client";

import React, { useState, useRef } from 'react';
import { MapPin, X, Plus, Save, RotateCcw, ImageIcon, Loader2, Check, AlertCircle } from 'lucide-react';
import { buttonClass } from "@/lib/ui";
import { FOTO_LADO_MAXIMO, FOTO_MAX_BYTES, FOTO_QUALIDADE } from "@/lib/foto-clinica";

interface Annotation {
  id: string;
  x: number; // Porcentagem (0-100)
  y: number; // Porcentagem (0-100)
  label: string;
}

interface ImageAnnotatorProps {
  patientId: string;
  patientName: string;
}

function lerComoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function carregarImagem(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('formato'));
    img.src = src;
  });
}

/*
 * Reduz a foto (maior lado até FOTO_LADO_MAXIMO) e converte para JPEG no próprio aparelho, antes do envio.
 * Ganhos: o envio cabe no limite da Vercel (4,5 MB), gasta menos dados no celular e o novo arquivo sai sem os
 * metadados EXIF da câmera, como a localização do GPS. O navegador já aplica a rotação da foto ao desenhar.
 * Usa data: URL (e não blob:) porque a CSP só libera imagens de 'self' e data:.
 */
async function prepararFoto(file: File): Promise<string> {
  const img = await carregarImagem(await lerComoDataUrl(file));
  const escala = Math.min(1, FOTO_LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#ffffff'; // PNG com transparência não vira fundo preto no JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', FOTO_QUALIDADE);
  if ((dataUrl.length * 3) / 4 > FOTO_MAX_BYTES) throw new Error('grande');
  return dataUrl;
}

export function ImageAnnotator({ patientId, patientName }: ImageAnnotatorProps) {
  const [image, setImage] = useState<string | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [erroFoto, setErroFoto] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [procedureName, setProcedureName] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite escolher a mesma foto de novo
    if (!file) return;
    setPreparando(true);
    setErroFoto(null);
    try {
      setImage(await prepararFoto(file));
      setAnnotations([]); // Reseta ao trocar foto
      setSaveState('idle');
    } catch {
      setErroFoto('Não foi possível abrir esta foto. Tente outra, em JPG ou PNG.');
    } finally {
      setPreparando(false);
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    if (!isAdding || !containerRef.current || !image) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newAnnotation: Annotation = {
      id: Math.random().toString(36).slice(2, 11),
      x,
      y,
      label: `Ponto ${annotations.length + 1}`,
    };

    setAnnotations([...annotations, newAnnotation]);
    setIsAdding(false);
    setSaveState('idle');
  };

  const removeAnnotation = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setAnnotations(annotations.filter((a) => a.id !== id));
    setSaveState('idle');
  };

  const handleSave = async () => {
    if (!image || !procedureName.trim()) return;

    setSaveState('saving');
    setErroSalvar(null);

    try {
      const res = await fetch('/api/medical-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId,
          procedureName: procedureName.trim(),
          imageDataUrl: image,
          annotations,
        }),
      });

      if (!res.ok) {
        const corpo = await res.json().catch(() => null);
        setErroSalvar(typeof corpo?.error === 'string' ? corpo.error : 'Não foi possível salvar. Tente de novo.');
        setSaveState('error');
        return;
      }

      setSaveState('success');
    } catch {
      setErroSalvar('Sem conexão. Confira a internet e tente de novo.');
      setSaveState('error');
    }
  };

  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-4 shadow-xl sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-medium">Evolução com foto</h2>
          <p className="truncate text-sm text-muted">{patientName}</p>
        </div>
        {image && (
          <button
            type="button"
            onClick={() => { setAnnotations([]); setSaveState('idle'); }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted transition-colors hover:text-foreground"
            title="Limpar marcações"
            aria-label="Limpar marcações"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        )}
      </div>

      {!image ? (
        <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border p-6 text-center transition-all hover:bg-secondary/30 active:scale-[0.99] sm:h-80 sm:p-12">
          <div className="rounded-full bg-primary/10 p-4">
            {preparando ? <Loader2 className="h-10 w-10 animate-spin text-primary-ink" /> : <ImageIcon className="h-10 w-10 text-primary-ink" />}
          </div>
          <span className="mt-4 text-lg font-medium">{preparando ? 'Preparando a foto…' : 'Tirar ou escolher foto'}</span>
          <span className="text-sm text-muted">JPG, PNG ou WEBP. A foto é reduzida no aparelho antes do envio.</span>
          {erroFoto && <span role="alert" className="mt-3 text-sm font-medium text-red-700 dark:text-red-300">{erroFoto}</span>}
          <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={handleImageUpload} disabled={preparando} />
        </label>
      ) : (
        <div className="space-y-4">
          <div
            ref={containerRef}
            onClick={handleContainerClick}
            className={`relative max-w-full overflow-hidden rounded-2xl border border-border bg-black shadow-inner ${isAdding ? 'cursor-crosshair' : 'cursor-default'}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={`Foto clínica de ${patientName}`}
              className="h-auto w-full select-none"
              onDragStart={(e) => e.preventDefault()}
            />

            {/* Marcações em porcentagem da foto, para valer em qualquer tamanho de tela */}
            {annotations.map((a) => (
              <div
                key={a.id}
                className="group absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${a.x}%`, top: `${a.y}%` }}
              >
                <div className="relative">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary shadow-lg shadow-black/30">
                    <MapPin className="h-4 w-4 text-white" />
                  </div>
                  <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-2 py-0.5 text-xs font-medium text-white">
                    {a.label}
                  </span>
                </div>
              </div>
            ))}

            {isAdding && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-primary/10">
                <p className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xl">
                  Toque na foto para marcar
                </p>
              </div>
            )}
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">Procedimento realizado</span>
            <input
              type="text"
              value={procedureName}
              onChange={(e) => { setProcedureName(e.target.value); setSaveState('idle'); }}
              placeholder="Ex.: Criolipólise, abdômen"
              maxLength={200}
              className="min-h-12 w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 text-base font-medium outline-none transition-all focus:border-primary sm:text-sm"
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            {!isAdding ? (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className={buttonClass({ variant: "outline", block: true, className: "sm:flex-1" })}
              >
                <Plus className="h-5 w-5" />
                Adicionar marcação
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className={buttonClass({ variant: "outline", block: true, className: "sm:flex-1" })}
              >
                <X className="h-5 w-5" />
                Cancelar marcação
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!procedureName.trim() || saveState === 'saving' || saveState === 'success'}
              className={buttonClass({ block: true, className: "sm:flex-1 disabled:opacity-60" })}
            >
              {saveState === 'saving' && <Loader2 className="h-4 w-4 animate-spin" />}
              {saveState === 'success' && <Check className="h-4 w-4" />}
              {saveState === 'error' && <AlertCircle className="h-4 w-4" />}
              {saveState === 'idle' && <Save className="h-4 w-4" />}
              {saveState === 'success' ? 'Registro salvo' : saveState === 'saving' ? 'Salvando…' : 'Salvar registro'}
            </button>
          </div>

          {erroSalvar && (
            <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{erroSalvar}</p>
          )}

          <label className={buttonClass({ variant: "ghost", block: true, className: "cursor-pointer" })}>
            <ImageIcon className="h-4 w-4" />
            Trocar foto
            <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={handleImageUpload} disabled={preparando} />
          </label>
          {erroFoto && <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{erroFoto}</p>}
        </div>
      )}

      {annotations.length > 0 && (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="eyebrow text-muted">Marcações</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {annotations.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/50 py-1 pl-3 pr-1">
                <span className="text-sm font-medium">{a.label}</span>
                <button
                  type="button"
                  onClick={() => removeAnnotation(a.id)}
                  className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-sm text-muted transition-colors hover:text-foreground"
                  aria-label={`Remover ${a.label}`}
                >
                  <X className="h-4 w-4" />
                  <span className="hidden sm:inline">Remover</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
