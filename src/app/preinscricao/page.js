'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  CheckCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  GraduationCap,
  User,
  Phone,
  Mail,
  BookOpen,
  Calendar,
  Users,
  IdCard,
  Plus,
  X,
} from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

export default function PreInscricaoPage() {
  const [form, setForm] = useState({
    nome: '',
    data_nascimento: '',
    genero: '',
    bi: '',
    whatsapp: '',
    email: '',
    observacao: '',
  })
  // Um ou mais cursos que a pessoa pretende fazer.
  const [cursos, setCursos] = useState([''])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const atualizarCurso = (i, valor) =>
    setCursos((prev) => prev.map((c, idx) => (idx === i ? valor : c)))
  const adicionarCurso = () =>
    setCursos((prev) => (prev.length >= 5 ? prev : [...prev, '']))
  const removerCurso = (i) =>
    setCursos((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== i)))
  const listaCursos = cursos.map((c) => c.trim()).filter(Boolean)
  const cursosTexto = listaCursos.join(', ')

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    if (isLoading) return

    if (!form.nome.trim()) {
      setError('Indique o seu nome completo.')
      return
    }
    if (!form.data_nascimento) {
      setError('Indique a sua data de nascimento.')
      return
    }
    if (!form.genero) {
      setError('Indique o seu género.')
      return
    }
    if (!form.bi.trim()) {
      setError('Indique o número do BI (NIF).')
      return
    }
    if (!form.whatsapp.trim()) {
      setError('Indique o seu número de WhatsApp.')
      return
    }
    if (listaCursos.length === 0) {
      setError('Escreva o nome do curso que pretende.')
      return
    }

    setError('')
    setIsLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/preinscricoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: form.nome,
          data_nascimento: form.data_nascimento,
          genero: form.genero,
          bi: form.bi,
          whatsapp: form.whatsapp,
          email: form.email,
          curso_pretendido: cursosTexto,
          observacao: form.observacao,
        }),
      })
      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Não foi possível enviar a pré-inscrição.')
      }
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Não foi possível enviar a pré-inscrição.')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <main className="min-h-screen bg-[#4A0E6B] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center space-y-5 bg-white rounded-2xl p-8 shadow-2xl">
          <div className="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="size-12 text-green-600" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
            Pré-inscrição recebida!
          </h1>
          <p className="text-gray-500 leading-relaxed">
            Obrigado, <strong>{form.nome.trim()}</strong>. A equipa da Academia Kamatambu
            vai entrar em contacto pelo WhatsApp para confirmar a sua inscrição no curso{' '}
            <strong>{cursosTexto}</strong>.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4A0E6B] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4A0E6B]/20 transition-all hover:-translate-y-0.5 hover:bg-[#3b0b56]"
            >
              Voltar ao início <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F4F5F7]">
      {/* Header */}
      <header className="bg-[#4A0E6B] text-white">
        <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 flex items-center gap-4">
          <Image
            src="/logo-aeupa.svg"
            alt="Academia Kamatambu"
            width={200}
            height={49}
            className="h-9 w-auto object-contain shrink-0 brightness-0 invert sm:h-11"
            priority
          />
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-2xl font-extrabold leading-tight">
              Pré-inscrição
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Academia Kamatambu × AEUPA-IB · Icolo e Bengo
            </p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
          Preencha os seus dados e escolha o curso que pretende. A equipa entra em contacto
          para confirmar a inscrição, os descontos e a certificação gratuita.
        </p>

        {error && (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 border border-red-200 mb-6">
            <AlertCircle className="size-5 shrink-0 mt-0.5 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <User className="size-5 text-[#4A0E6B]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
              Os seus dados
            </h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Nome completo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.nome}
              onChange={(e) => set('nome', e.target.value)}
              placeholder="Ex.: João Manuel"
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-gray-400" /> Data de nascimento{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.data_nascimento}
                onChange={(e) => set('data_nascimento', e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-gray-400" /> Género{' '}
                <span className="text-red-500">*</span>
              </label>
              <select
                value={form.genero}
                onChange={(e) => set('genero', e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
              >
                <option value="">Selecione</option>
                <option value="Masculino">Masculino</option>
                <option value="Feminino">Feminino</option>
              </select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 inline-flex items-center gap-1.5">
                <IdCard className="size-3.5 text-gray-400" /> BI / NIF{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.bi}
                onChange={(e) => set('bi', e.target.value)}
                placeholder="Ex.: 004123456LA041"
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 inline-flex items-center gap-1.5">
                <Phone className="size-3.5 text-gray-400" /> WhatsApp (+244){' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={form.whatsapp}
                onChange={(e) => set('whatsapp', e.target.value)}
                placeholder="Ex.: 929 676 626"
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 inline-flex items-center gap-1.5">
                <Mail className="size-3.5 text-gray-400" /> Email (opcional)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="Ex.: joao@email.com"
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-5 text-[#4A0E6B]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
              Curso que pretende
            </h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5 text-gray-400" /> Nome do curso{' '}
              <span className="text-red-500">*</span>
            </label>
            {cursos.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  value={c}
                  onChange={(e) => atualizarCurso(i, e.target.value)}
                  placeholder={
                    i === 0
                      ? 'Escreva o nome do curso. Ex.: Eletricidade, Excel, Inglês...'
                      : `Outro curso (${i + 1}º)`
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
                />
                {cursos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removerCurso(i)}
                    title="Remover curso"
                    aria-label={`Remover curso ${i + 1}`}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            ))}
            {cursos.length < 5 && (
              <button
                type="button"
                onClick={adicionarCurso}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4A0E6B]/30 bg-[#4A0E6B]/5 px-4 py-2 text-xs font-semibold text-[#4A0E6B] transition-colors hover:bg-[#4A0E6B]/10"
              >
                <Plus className="size-4" /> Adicionar outro curso
              </button>
            )}
            <p className="text-xs text-gray-400">
              Pode indicar mais do que um curso. Clique em “Adicionar outro curso” para
              acrescentar.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Observação (opcional)
            </label>
            <textarea
              rows={3}
              value={form.observacao}
              onChange={(e) => set('observacao', e.target.value)}
              placeholder="Ex.: prefiro aos sábados, em Cacuaco"
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#4A0E6B] focus:ring-4 focus:ring-[#4A0E6B]/10"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 font-display text-sm font-bold text-[#0F172A] transition-all hover:-translate-y-0.5 hover:border-[#4A0E6B]/40"
          >
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8CE000] px-6 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-lg shadow-[#8CE000]/30 transition-all hover:-translate-y-0.5 hover:bg-[#7BC700] disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> A enviar...
              </>
            ) : (
              <>
                Enviar pré-inscrição <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  )
}
