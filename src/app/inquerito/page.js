'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle, ArrowRight, AlertCircle } from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

const FASES = [
  { value: '1_2_ano', label: '1.º ou 2.º Ano' },
  { value: '3_4_ano', label: '3.º ou 4.º Ano' },
  { value: 'finalista', label: 'Finalista (Estágio/Monografia)' },
  { value: 'recem_licenciado', label: 'Recém-licenciado' },
]

const AEUPA = [
  { value: 'sim', label: 'Sim, já possuo' },
  { value: 'elegivel', label: 'Ainda não, mas sou elegível e vou tratar' },
  { value: 'nao_associado', label: 'Não sou associado' },
]

const EMP = [
  { value: 'EMP-01', label: 'Elaboração de Currículo (CV)' },
  { value: 'EMP-02', label: 'Simulação de Entrevistas' },
  { value: 'EMP-03/04', label: 'Oratória e Comunicação' },
  { value: 'EMP-05/06', label: 'Liderança e Gestão de Tempo' },
  { value: 'EMP-07/08', label: 'Ética e Empreendedorismo' },
]

const TEC = [
  { value: 'TEC-01', label: 'Informática na Ótica do Utilizador' },
  { value: 'TEC-02', label: 'Excel Prático para o Trabalho' },
  { value: 'TEC-03', label: 'IA Aplicada aos Estudos/Monografia' },
  { value: 'TEC-04', label: 'Design Gráfico' },
  { value: 'TEC-05', label: 'Marketing Digital' },
]

const INTERESSE = [
  { value: 'sim', label: 'Sim, muito interesse' },
  { value: 'talvez', label: 'Talvez, depende do horário' },
  { value: 'nao', label: 'Não, prefiro oficinas rápidas' },
]

const AREA = [
  { value: 'admin_linguas', label: 'Área Administrativa & Línguas (20% OFF): Inglês, Gestão/Administração, Secretariado, RH.' },
  { value: 'tecnica_industrial', label: 'Área Técnica & Industrial (15% OFF): Eletricidade, Frio, Automação, Redes PC, CCTV, Higiene/Segurança.' },
]

const HORARIO = [
  { value: 'sabados_cacuaco', label: 'Sábados (Academia em Cacuaco)' },
  { value: 'dias_uteis_poslaboral', label: 'Dias úteis (Pós-laboral)' },
  { value: 'campus', label: 'Diretamente no Campus' },
]

function toggleLimited(list, value, limit) {
  if (list.includes(value)) return list.filter((v) => v !== value)
  if (list.length >= limit) return list
  return [...list, value]
}

export default function InqueritoPage() {
  const [form, setForm] = useState({
    instituicao_ensino: '',
    fase_academica: '',
    aeupa_ib: '',
    oficinas_emp: [],
    oficinas_tec: [],
    interesse_curso_longo: '',
    area_preferida: '',
    horario_local: '',
    nome: '',
    whatsapp: '',
    curso_universitario: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.instituicao_ensino || !form.fase_academica || !form.aeupa_ib ||
        !form.interesse_curso_longo || !form.horario_local) {
      setError('Preencha os campos obrigatórios.')
      return
    }
    setIsLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/inquerito`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Erro ao submeter')
      setSuccess(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="size-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Obrigado pela participação!</h1>
          <p className="text-gray-500">O seu inquérito foi submetido com sucesso. Entraremos em contacto brevemente.</p>
          <Link href="/" className="inline-flex items-center gap-2 text-[#006c49] font-semibold hover:underline">
            Voltar ao início <ArrowRight className="size-4" />
          </Link>
        </div>
      </main>
    )
  }

  const sectionTitle = (text) => (
    <h2 className="text-lg font-bold text-gray-900 mt-8 mb-3 border-b border-gray-200 pb-2">{text}</h2>
  )

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-[#006c49] text-white py-6 px-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Image src="/LOGOTIPO 02.svg" alt="Academia Kamatambu" width={60} height={60} className="object-contain brightness-0 invert" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Inquérito de Diagnóstico Académico e Profissional</h1>
            <p className="text-sm text-white/80">Academia Kamatambu × AEUPA-IB | Ciclo 2026–2027</p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <p className="text-sm text-gray-500">Responde em 1 minuto e ajuda-nos a abrir as primeiras turmas com isenção de inscrição, certificação gratuita e descontos exclusivos até 20% para estudantes de Icolo e Bengo.</p>

        {error && (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 border border-red-200">
            <AlertCircle className="size-5 shrink-0 mt-0.5 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {sectionTitle('1. Perfil académico e elegibilidade')}

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">1. Instituição de Ensino Superior <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={form.instituicao_ensino}
            onChange={(e) => set('instituicao_ensino', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20 outline-none"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">2. Fase Académica <span className="text-red-500">*</span></label>
          <div className="space-y-2">
            {FASES.map((f) => (
              <label key={f.value} className="flex items-center gap-2 text-sm text-gray-700">
                <input type="radio" name="fase" value={f.value} checked={form.fase_academica === f.value} onChange={() => set('fase_academica', f.value)} />
                {f.label}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">3. Possuis cartão ou declaração ativa da AEUPA-IB? <span className="text-red-500">*</span></label>
          <div className="space-y-2">
            {AEUPA.map((a) => (
              <label key={a.value} className="flex items-center gap-2 text-sm text-gray-700">
                <input type="radio" name="aeupa" value={a.value} checked={form.aeupa_ib === a.value} onChange={() => set('aeupa_ib', a.value)} />
                {a.label}
              </label>
            ))}
          </div>
        </div>

        {sectionTitle('2. Prioridades nas oficinas rápidas (até 2 por grupo)')}

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">4. Oficinas de Empregabilidade (EMP)</label>
          <div className="space-y-2">
            {EMP.map((o) => (
              <label key={o.value} className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.oficinas_emp.includes(o.value)}
                  onChange={() => set('oficinas_emp', toggleLimited(form.oficinas_emp, o.value, 2))}
                />
                {o.label}
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-400">Selecionadas: {form.oficinas_emp.length}/2</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">5. Oficinas Técnicas Práticas (TEC)</label>
          <div className="space-y-2">
            {TEC.map((o) => (
              <label key={o.value} className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.oficinas_tec.includes(o.value)}
                  onChange={() => set('oficinas_tec', toggleLimited(form.oficinas_tec, o.value, 2))}
                />
                {o.label}
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-400">Selecionadas: {form.oficinas_tec.length}/2</p>
        </div>

        {sectionTitle('3. Cursos profissionais longos & logística')}

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">6. Tens interesse num Curso Profissional Longo (certificação gratuita + prestações)? <span className="text-red-500">*</span></label>
          <div className="space-y-2">
            {INTERESSE.map((i) => (
              <label key={i.value} className="flex items-center gap-2 text-sm text-gray-700">
                <input type="radio" name="interesse" value={i.value} checked={form.interesse_curso_longo === i.value} onChange={() => set('interesse_curso_longo', i.value)} />
                {i.label}
              </label>
            ))}
          </div>
        </div>

        {(form.interesse_curso_longo === 'sim' || form.interesse_curso_longo === 'talvez') && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">7. Se respondeste Sim ou Talvez, qual área preferes?</label>
            <div className="space-y-2">
              {AREA.map((a) => (
                <label key={a.value} className="flex items-start gap-2 text-sm text-gray-700">
                  <input type="radio" name="area" value={a.value} checked={form.area_preferida === a.value} onChange={() => set('area_preferida', a.value)} className="mt-1" />
                  {a.label}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">8. Melhor horário/local para frequentares as formações? <span className="text-red-500">*</span></label>
          <div className="space-y-2">
            {HORARIO.map((h) => (
              <label key={h.value} className="flex items-center gap-2 text-sm text-gray-700">
                <input type="radio" name="horario" value={h.value} checked={form.horario_local === h.value} onChange={() => set('horario_local', h.value)} />
                {h.label}
              </label>
            ))}
          </div>
        </div>

        {sectionTitle('Contacto (opcional)')}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">Nome Completo</label>
            <input
              type="text"
              value={form.nome}
              onChange={(e) => set('nome', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20 outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">WhatsApp (+244)</label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => set('whatsapp', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20 outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Curso Universitário</label>
          <input
            type="text"
            value={form.curso_universitario}
            onChange={(e) => set('curso_universitario', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20 outline-none"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#006c49] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005a3d] disabled:opacity-60 transition-colors"
          >
            {isLoading ? 'A submeter...' : 'Submeter inquérito'}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </form>
    </main>
  )
}
