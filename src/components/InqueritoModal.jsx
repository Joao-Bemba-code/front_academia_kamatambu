'use client'

import { useEffect, useState } from 'react'
import { X, ClipboardList } from 'lucide-react'

const CHAVE = 'inquerito_modal_fechado_em'
const UM_DIA = 24 * 60 * 60 * 1000

export default function InqueritoModal() {
  const [open, setOpen] = useState(false)

  // Abre ao entrar na pagina. So nao abre se o utilizador o fechou nas ultimas 24 horas.
  useEffect(() => {
    let mostrar = true
    try {
      const fechado = Number(localStorage.getItem(CHAVE) || 0)
      if (fechado && Date.now() - fechado <= UM_DIA) mostrar = false
    } catch (e) {
      // Sem acesso ao localStorage: abre sempre.
    }
    if (!mostrar) return
    const t = setTimeout(() => setOpen(true), 400)
    return () => clearTimeout(t)
  }, [])

  // Fechar guarda a hora. Assim o modal volta so depois de 1 dia.
  const fechar = () => {
    try {
      localStorage.setItem(CHAVE, String(Date.now()))
    } catch (e) {
      // Sem acesso ao localStorage: fecha so nesta visita.
    }
    setOpen(false)
  }

  // Bloqueia o scroll da pagina enquanto o modal esta aberto.
  useEffect(() => {
    if (!open) return
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = anterior
    }
  }, [open])

  // Fecha com a tecla Escape.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') fechar()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-4">
      <div
        className="flex h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Inquérito de Diagnóstico Académico e Profissional"
      >
        <div className="flex items-center gap-2 border-b border-gray-200 bg-[#006c49] px-3 py-2.5 text-white sm:px-4">
          <ClipboardList className="size-5 shrink-0" />
          <p className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">
            Inquérito de Diagnóstico — 1 minuto
          </p>
          <button
            type="button"
            onClick={fechar}
            title="Fechar"
            aria-label="Fechar inquérito"
            className="shrink-0 rounded-lg p-1.5 hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        </div>

        <iframe
          src="/inquerito"
          title="Inquérito de Diagnóstico Académico e Profissional"
          className="min-h-0 flex-1 w-full border-0"
        />

      </div>
    </div>
  )
}
