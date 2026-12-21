'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  CheckCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  ClipboardList,
  GraduationCap,
  BookOpen,
  Users,
  Calendar,
  Phone,
  Mail,
  ChevronRight,
  Sparkles,
  Plus,
  X,
} from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

const UNIVERSIDADES_ICOLO_BENGO = [
  'Instituto Superior de Angola (ISA)',
  'Instituto Superior Politécnico Intercontinental de Luanda (ISPIL)',
  'Instituto Superior Politécnico de Kangonjo (ISKA)',
  'Instituto Superior Politécnico do Zango (ISPOZANGO)',
  'Instituto Superior Politécnico Crescente (ISPC)',
]

const ESCOLAS_MEDIO_ICOLO_BENGO = [
  'Liceu n.º 6.026',
  'Liceu n.º 6.072 – Chevron',
  'Liceu n.º 6.075 – Km 44',
  'Instituto Politécnico – Luther Rescova n.º 6.090 (Zango 5)',
  'Instituto Politécnico Industrial 17 de Dezembro n.º 2047 (Zango 8 000)',
  'Complexo Escolar n.º 2030',
  'Complexo Escolar n.º 6025 – Km 36',
  'Complexo Escolar n.º 6028 – Cabiri',
  'Complexo Escolar n.º 6011 – Catete',
  'Complexo Escolar n.º 6012 – Catete',
  'Complexo Escolar n.º 6050 – Cassoneca',
  'Complexo Escolar n.º 6064 – Nova Caxicane',
  'Complexo Escolar n.º 6074 – Aldeia Solar',
  'Complexo Escolar n.º 6076 – Nova Centralidade',
]

// Dados de cada nível de ensino: instituições, texto de ajuda e fases académicas.
const ESTRUTURAS_ENSINO = {
  superior: {
    titulo: 'Ensino Superior',
    descricao: 'Instituto superior ou universidade',
    instituicaoLabel: 'Instituição de Ensino Superior',
    placeholder: 'Selecione a universidade...',
    lista: UNIVERSIDADES_ICOLO_BENGO,
    ajuda: 'Universidades de Icolo e Bengo. Se a sua não estiver na lista, escolha “Outra”.',
    fases: [
      { value: '1_2_ano', label: '1.º ou 2.º Ano', desc: 'Início da licenciatura' },
      { value: '3_4_ano', label: '3.º ou 4.º Ano', desc: 'Metade ou fim do curso' },
      { value: 'finalista', label: 'Finalista', desc: 'Estágio ou monografia' },
      { value: 'recem_licenciado', label: 'Recém-licenciado', desc: 'Já concluiu' },
    ],
  },
  medio: {
    titulo: 'Ensino Médio',
    descricao: 'Liceu, escola ou instituto médio',
    instituicaoLabel: 'Escola do Ensino Médio',
    placeholder: 'Selecione a escola...',
    lista: ESCOLAS_MEDIO_ICOLO_BENGO,
    ajuda: 'Escolas do II ciclo (ensino médio) de Icolo e Bengo. Se a sua não estiver na lista, escolha “Outra”.',
    fases: [
      { value: '10_classe', label: '10.ª Classe', desc: 'Início do ensino médio' },
      { value: '11_classe', label: '11.ª Classe', desc: 'Meio do ensino médio' },
      { value: '12_classe', label: '12.ª Classe', desc: 'Último ano do ensino geral' },
      { value: '13_classe', label: '13.ª Classe', desc: 'Curso técnico-profissional' },
    ],
  },
}

const NIVEIS = [
  { value: 'superior', label: 'Ensino Superior', desc: 'Instituto superior ou universidade' },
  { value: 'medio', label: 'Ensino Médio', desc: 'Liceu, escola ou instituto médio' },
]

const AEUPA = [
  { value: 'sim', label: 'Sim, já possuo', desc: 'Cartão ou declaração ativa' },
  { value: 'elegivel', label: 'Ainda não, mas sou elegível', desc: 'Vou tratar de associar-me' },
  { value: 'nao_associado', label: 'Não sou associado', desc: 'Ainda não faço parte' },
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
  { value: 'sim', label: 'Sim, muito interesse', desc: 'Quero inscrever-me' },
  { value: 'talvez', label: 'Talvez', desc: 'Depende do horário' },
  { value: 'nao', label: 'Não', desc: 'Prefiro oficinas rápidas' },
]

const AREA = [
  { value: 'admin_linguas', label: 'Área Administrativa & Línguas', desc: 'Inglês, Gestão, Secretariado, RH — 20% OFF' },
  { value: 'tecnica_industrial', label: 'Área Técnica & Industrial', desc: 'Eletricidade, Frio, Automação, Redes, CCTV — 15% OFF' },
]

const HORARIO = [
  { value: 'sabados_cacuaco', label: 'Sábados em Cacuaco', desc: 'Academia em Cacuaco' },
  { value: 'dias_uteis_poslaboral', label: 'Dias úteis pós-laboral', desc: 'Após o trabalho' },
  { value: 'campus', label: 'Diretamente no Campus', desc: 'Na própria universidade' },
]

const STEPS = [
  { id: 1, title: 'Perfil académico', icon: GraduationCap },
  { id: 2, title: 'Oficinas rápidas', icon: BookOpen },
  { id: 3, title: 'Cursos longos', icon: Sparkles },
  { id: 4, title: 'Contacto', icon: Users },
]

function toggleLimited(list, value, limit) {
  if (list.includes(value)) return list.filter((v) => v !== value)
  if (list.length >= limit) return list
  return [...list, value]
}

function CardOption({ selected, onClick, label, desc }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl border p-4 sm:p-4 transition-all active:scale-[0.99] ${
        selected
          ? 'border-[#006c49] bg-[#006c49]/5 ring-2 ring-[#006c49]/20'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-[#006c49]/40 hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
            selected ? 'border-[#006c49] bg-[#006c49]' : 'border-gray-300'
          }`}
        >
          {selected && <CheckCircle className="size-3.5 text-white" />}
        </div>
        <div className="min-w-0">
          <div className={`text-sm font-semibold ${selected ? 'text-[#006c49]' : 'text-gray-900 dark:text-gray-100'}`}>{label}</div>
          {desc && <div className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-0.5">{desc}</div>}
        </div>
      </div>
    </button>
  )
}

function CheckboxCard({ checked, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl border px-4 sm:px-4 py-3 sm:py-3 transition-all active:scale-[0.99] ${
        checked
          ? 'border-[#006c49] bg-[#006c49]/5'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-[#006c49]/40 hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex size-5 shrink-0 items-center justify-center rounded-md border-2 ${
            checked ? 'border-[#006c49] bg-[#006c49]' : 'border-gray-300'
          }`}
        >
          {checked && <CheckCircle className="size-3.5 text-white" />}
        </div>
        <span className={`text-sm ${checked ? 'font-semibold text-[#006c49]' : 'text-gray-700 dark:text-gray-200'}`}>{label}</span>
      </div>
    </button>
  )
}

export default function InqueritoPage() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    nivel_academico: '',
    instituicao_ensino: '',
    fase_academica: '',
    aeupa_ib: '',
    oficinas_emp: [],
    oficinas_tec: [],
    interesse_curso_longo: '',
    area_preferida: '',
    curso_pretendido: '',
    horario_local: '',
    nome: '',
    whatsapp: '',
    curso_universitario: '',
  })
  // Um ou mais cursos que a pessoa pretende fazer.
  const [cursos, setCursos] = useState([''])
  const [instSelect, setInstSelect] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  // O inquérito só abre com um link de partilha válido (?ref=UUID).
  const [linkUuid, setLinkUuid] = useState('')
  const [linkEstado, setLinkEstado] = useState('a_verificar')
  const [acessoEnviado, setAcessoEnviado] = useState(false)

  // Guarda o estado do formulário ao entrar num passo, para só avançar
  // automaticamente depois de o utilizador alterar algo (evita saltos ao voltar).
  const entryFormRef = useRef(null)
  useEffect(() => {
    entryFormRef.current = { ...form }
  }, [step])

  // Avança automaticamente para o passo seguinte quando o passo actual fica
  // completo, mas apenas depois de o utilizador ter alterado algo nesse passo.
  // Assim, ao voltar a um passo já completo, não salta sozinho e permite editar.
  useEffect(() => {
    if (step !== 1 && step !== 3) return
    const err = validateStep(step)
    if (err) return
    const changed =
      entryFormRef.current === null ||
      JSON.stringify(form) !== JSON.stringify(entryFormRef.current)
    if (!changed) return
    const timer = setTimeout(() => {
      setStep((s) => Math.min(s + 1, STEPS.length))
    }, 700)
    return () => clearTimeout(timer)
  }, [step, form])

  // Leva a vista ao topo sempre que muda de passo.
  useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref')
    let vivo = true

    const validar = (uuid) =>
      fetch(`${API_BASE_URL}/inquerito/validar/${encodeURIComponent(uuid)}`)
        .then((r) => r.json())
        .then((d) => {
          if (!vivo) return
          if (d && d.success) {
            setLinkUuid(uuid)
            setLinkEstado('valido')
          } else {
            setLinkEstado('invalido')
          }
        })
        .catch(() => {
          if (vivo) setLinkEstado('invalido')
        })

    if (ref) {
      validar(ref)
    } else {
      // Sem link na URL (ex.: botão da página inicial): abre logo o inquérito
      // e usa o link público do site em segundo plano.
            Promise.resolve().then(() => {
        if (vivo) setLinkEstado('valido')
      })
      fetch(`${API_BASE_URL}/inquerito/link-publico`)
        .then((r) => r.json())
        .then((d) => {
          if (!vivo) return
          if (d && d.success && d.data && d.data.uuid) {
            setLinkUuid(d.data.uuid)
          }
        })
        .catch(() => {})
    }

    return () => {
      vivo = false
    }
  }, [])

  // Conta a pessoa que abriu o link (uma vez por aparelho e por link).
  useEffect(() => {
    if (linkEstado !== 'valido' || !linkUuid || acessoEnviado) return
    setAcessoEnviado(true)
    let dispositivo = ''
    try {
      dispositivo = localStorage.getItem('kamatambu_dispositivo') || ''
      if (!dispositivo) {
        dispositivo =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()) + '-' + Math.random().toString(36).slice(2)
        localStorage.setItem('kamatambu_dispositivo', dispositivo)
      }
    } catch (e) {
      dispositivo = 'sessao-' + String(Date.now()) + '-' + Math.random().toString(36).slice(2)
    }
    fetch(`${API_BASE_URL}/inquerito/acesso`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ link_uuid: linkUuid, dispositivo }),
    }).catch(() => {})
  }, [linkEstado, linkUuid, acessoEnviado])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const atualizarCurso = (i, valor) =>
    setCursos((prev) => prev.map((c, idx) => (idx === i ? valor : c)))
  const adicionarCurso = () =>
    setCursos((prev) => (prev.length >= 5 ? prev : [...prev, '']))
  const removerCurso = (i) =>
    setCursos((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== i)))
  const listaCursos = cursos.map((c) => c.trim()).filter(Boolean)
  const cursosTexto = listaCursos.join(', ')

  const estrutura = ESTRUTURAS_ENSINO[form.nivel_academico] || null

  const handleInstSelect = (value) => {
    setInstSelect(value)
    if (value && value !== 'outra') {
      set('instituicao_ensino', value)
    } else {
      set('instituicao_ensino', '')
    }
  }

  // Ao mudar o nível, limpa os campos que dependem dele.
  const handleNivel = (nivel) => {
    if (form.nivel_academico === nivel) return
    setError('')
    setInstSelect('')
    setForm((prev) => ({
      ...prev,
      nivel_academico: nivel,
      instituicao_ensino: '',
      fase_academica: '',
      curso_universitario: '',
    }))
  }

  const validateStep = (s) => {
    if (s === 1) {
      if (!form.nivel_academico) return 'Selecione o nível académico.'
      if (!form.instituicao_ensino) {
        return form.nivel_academico === 'medio'
          ? 'Selecione a escola do ensino médio.'
          : 'Selecione a instituição de ensino superior.'
      }
      if (!form.fase_academica) return 'Selecione a fase académica.'
      if (!form.aeupa_ib) return 'Indique se possui cartão/declaração da AEUPA-IB.'
    }
    if (s === 3) {
      if (!form.interesse_curso_longo) return 'Indique o interesse num curso profissional longo.'
      if (!form.horario_local) return 'Selecione o melhor horário/local.'
    }
    if (s === 4) {
      if (!form.nome.trim()) return 'Indique o seu nome.'
    }
    return ''
  }

  const goNext = () => {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setError('')
    setStep((s) => Math.min(s + 1, STEPS.length))
  }

  const goPrev = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 1))
  }

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    if (isLoading) return
    const err = validateStep(3) || validateStep(4)
    if (err) {
      setError(err)
      setStep(validateStep(3) ? 3 : 4)
      return
    }
    setError('')
    setIsLoading(true)
    try {
      let uuid = linkUuid
      if (!uuid) {
        // Ainda sem link público (ex.: API lenta ao abrir): tenta obtê-lo agora.
        const rLink = await fetch(`${API_BASE_URL}/inquerito/link-publico`)
        const dLink = await rLink.json()
        uuid = dLink && dLink.success && dLink.data ? dLink.data.uuid : ''
        if (!uuid) throw new Error('Não foi possível enviar o inquérito. Tenta novamente.')
        setLinkUuid(uuid)
      }
      const response = await fetch(`${API_BASE_URL}/inquerito`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, curso_pretendido: cursosTexto, link_uuid: uuid }),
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

  if (linkEstado !== 'valido') {
    const aVerificar = linkEstado === 'a_verificar'
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6faff] px-4 py-12">
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-gray-100 bg-white dark:bg-gray-800 p-8 text-center shadow-card">
          {aVerificar ? (
            <>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#006c49]/10">
                <Loader2 className="size-8 animate-spin text-[#006c49]" />
              </div>
              <h1 className="text-xl font-semibold text-[#222c44]">A validar o link...</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Só um momento.</p>
            </>
          ) : (
            <>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-50">
                <AlertCircle className="size-9 text-rose-500" />
              </div>
              <h1 className="text-xl font-semibold text-[#222c44]">Link inválido ou expirado</h1>
              <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400 dark:text-gray-500">
                Este inquérito só abre com o link enviado pela Academia Kamatambu.
                Pede um link novo à equipa.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-6 py-3 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d]"
              >
                Voltar ao início
                <ArrowRight className="size-4" />
              </Link>
            </>
          )}
        </div>
      </main>
    )
  }

  if (success) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#006c49] to-[#004d33] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center space-y-5 bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl">
          <div className="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="size-12 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Obrigado pela participação!</h1>
          <p className="text-gray-500 dark:text-gray-400 dark:text-gray-500 leading-relaxed">
            O seu inquérito foi submetido com sucesso. A equipa da Academia Kamatambu entrará em
            contacto brevemente com mais informações sobre as turmas, descontos e certificação gratuita.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#006c49] px-5 py-3 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d]"
            >
              Voltar ao início <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const progress = (step / STEPS.length) * 100

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-[#006c49] text-white">
        <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-4">
          <div className="flex items-center justify-between gap-3 ml-8 sm:ml-[24rem]">
            <Image
              src="/logo-kamatambu-icon.svg"
              alt="Academia Kamatambu"
              width={36}
              height={36}
              className="object-contain brightness-0 invert shrink-0"
              priority
            />
          </div>
          <h1 className="text-center text-lg sm:text-2xl font-bold leading-tight">
            Inquérito de Diagnóstico Académico e Profissional
          </h1>
          <p className="text-center text-xs sm:text-sm text-white/85 leading-relaxed max-w-2xl mx-auto">
            A Academia Kamatambu e a AEUPA-IB uniram-se para abrir formações práticas pensadas para ti no ciclo 2026–2027. Responde ao nosso inquérito rápido (leva apenas 1 minuto) e ajuda a escolher os cursos prioritários para garantir acesso
          </p>
        </div>
      </header>

      {/* Progress */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 dark:text-gray-500">
              Passo {step} de {STEPS.length}
            </span>
            <span className="text-xs font-semibold text-[#006c49]">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#006c49] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-1">
            {STEPS.map((s) => {
              const Icon = s.icon
              const active = s.id === step
              const done = s.id < step
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  className={`flex-1 flex flex-col items-center gap-1 py-1 rounded-lg transition-colors ${
                    s.id < step ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div
                    className={`flex size-8 items-center justify-center rounded-full transition-colors ${
                      active
                        ? 'bg-[#006c49] text-white'
                        : done
                        ? 'bg-[#006c49]/15 text-[#006c49]'
                        : 'bg-gray-100 text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {done ? <CheckCircle className="size-4" /> : <Icon className="size-4" />}
                  </div>
                  <span
                    className={`text-[10px] sm:text-xs font-medium text-center leading-tight ${
                      active ? 'text-[#006c49]' : done ? 'text-gray-600' : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
        <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mb-6 leading-relaxed">
          Responde em 1 minuto e ajuda-nos a abrir as primeiras turmas com{' '}
          <strong>isenção de inscrição</strong>, <strong>certificação gratuita</strong> e{' '}
          <strong>descontos exclusivos até 20%</strong> para estudantes de Icolo e Bengo.
        </p>

        {error && (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 border border-red-200 mb-6">
            <AlertCircle className="size-5 shrink-0 mt-0.5 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <GraduationCap className="size-5 text-[#006c49]" />
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">Perfil académico</h2>
              </div>

              {/* Nível académico */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  1. Nível Académico <span className="text-red-500">*</span>
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {NIVEIS.map((n) => (
                    <CardOption
                      key={n.value}
                      selected={form.nivel_academico === n.value}
                      onClick={() => handleNivel(n.value)}
                      label={n.label}
                      desc={n.desc}
                    />
                  ))}
                </div>
              </div>

              {estrutura && (
                <>
                  {/* Instituição / Escola */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      2. {estrutura.instituicaoLabel} <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={instSelect}
                      onChange={(e) => handleInstSelect(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10"
                    >
                      <option value="">{estrutura.placeholder}</option>
                      {estrutura.lista.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                      <option value="outra">Outra (especificar)</option>
                    </select>
                    {instSelect === 'outra' && (
                      <input
                        type="text"
                        value={form.instituicao_ensino}
                        onChange={(e) => set('instituicao_ensino', e.target.value)}
                        placeholder="Escreva o nome da instituição"
                        className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10"
                        autoFocus
                      />
                    )}
                    <p className="text-xs text-gray-400 dark:text-gray-500">{estrutura.ajuda}</p>
                  </div>

                  {/* Fase */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      3. Fase Académica <span className="text-red-500">*</span>
                    </label>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {estrutura.fases.map((f) => (
                        <CardOption
                          key={f.value}
                          selected={form.fase_academica === f.value}
                          onClick={() => set('fase_academica', f.value)}
                          label={f.label}
                          desc={f.desc}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* AEUPA */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  4. Possuis cartão ou declaração ativa da AEUPA-IB? <span className="text-red-500">*</span>
                </label>
                <div className="grid sm:grid-cols-3 gap-2">
                  {AEUPA.map((a) => (
                    <CardOption
                      key={a.value}
                      selected={form.aeupa_ib === a.value}
                      onClick={() => set('aeupa_ib', a.value)}
                      label={a.label}
                      desc={a.desc}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="size-5 text-[#006c49]" />
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">Oficinas rápidas</h2>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 -mt-3">
                Escolhe até 2 opções por grupo (opcional).
              </p>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  5. Oficinas de Empregabilidade (EMP)
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {EMP.map((o) => (
                    <CheckboxCard
                      key={o.value}
                      checked={form.oficinas_emp.includes(o.value)}
                      onClick={() => set('oficinas_emp', toggleLimited(form.oficinas_emp, o.value, 2))}
                      label={o.label}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500">Selecionadas: {form.oficinas_emp.length}/2</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  6. Oficinas Técnicas Práticas (TEC)
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {TEC.map((o) => (
                    <CheckboxCard
                      key={o.value}
                      checked={form.oficinas_tec.includes(o.value)}
                      onClick={() => set('oficinas_tec', toggleLimited(form.oficinas_tec, o.value, 2))}
                      label={o.label}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500">Selecionadas: {form.oficinas_tec.length}/2</p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="size-5 text-[#006c49]" />
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">Cursos profissionais longos & logística</h2>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  7. Tens interesse num Curso Profissional Longo (certificação gratuita + prestações)?{' '}
                  <span className="text-red-500">*</span>
                </label>
                <div className="grid sm:grid-cols-3 gap-2">
                  {INTERESSE.map((i) => (
                    <CardOption
                      key={i.value}
                      selected={form.interesse_curso_longo === i.value}
                      onClick={() => set('interesse_curso_longo', i.value)}
                      label={i.label}
                      desc={i.desc}
                    />
                  ))}
                </div>
              </div>

              {(form.interesse_curso_longo === 'sim' || form.interesse_curso_longo === 'talvez') && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    8. Se respondeste Sim ou Talvez, qual área preferes?
                  </label>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {AREA.map((a) => (
                      <CardOption
                        key={a.value}
                        selected={form.area_preferida === a.value}
                        onClick={() => set('area_preferida', a.value)}
                                              label={a.label}
                      desc={a.desc}
                    />
                  ))}
                  </div>
                  {form.area_preferida && (
                    <div className="space-y-2 pt-1">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        Qual curso pretendes fazer?
                      </label>
                      {cursos.map((c, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={c}
                            onChange={(e) => atualizarCurso(i, e.target.value)}
                            placeholder={
                              i === 0
                                ? 'Ex.: Inglês, Eletricidade, Excel, Design Gráfico'
                                : `Outro curso (${i + 1}º)`
                            }
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10"
                          />
                          {cursos.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removerCurso(i)}
                              title="Remover curso"
                              aria-label={`Remover curso ${i + 1}`}
                              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 dark:text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#006c49]/30 bg-[#006c49]/5 px-4 py-2 text-xs font-semibold text-[#006c49] transition-colors hover:bg-[#006c49]/10"
                        >
                          <Plus className="size-4" /> Adicionar outro curso
                        </button>
                      )}
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        Escreve o curso que tens interesse. Podes indicar mais do que um curso e
                        deixar em branco se ainda não decidiste.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  9. Melhor horário/local para frequentares as formações? <span className="text-red-500">*</span>
                </label>
                <div className="grid sm:grid-cols-3 gap-2">
                  {HORARIO.map((h) => (
                    <CardOption
                      key={h.value}
                      selected={form.horario_local === h.value}
                      onClick={() => set('horario_local', h.value)}
                      label={h.label}
                      desc={h.desc}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <Users className="size-5 text-[#006c49]" />
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">Contacto</h2>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 -mt-3">
                Para podermos entrar em contacto e enviar informações sobre as turmas.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                    <Users className="size-3.5 text-gray-400 dark:text-gray-500" /> Nome Completo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.nome}
                    onChange={(e) => set('nome', e.target.value)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10"
                    placeholder="O seu nome"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                    <Phone className="size-3.5 text-gray-400 dark:text-gray-500" /> WhatsApp (+244)
                  </label>
                  <input
                    type="text"
                    value={form.whatsapp}
                    onChange={(e) => set('whatsapp', e.target.value)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10"
                    placeholder="+244 9xx xxx xxx"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                  <GraduationCap className="size-3.5 text-gray-400 dark:text-gray-500" />{' '}
                  {form.nivel_academico === 'medio' ? 'Curso / Área do Ensino Médio' : 'Curso Universitário'}
                </label>
                <input
                  type="text"
                  value={form.curso_universitario}
                  onChange={(e) => set('curso_universitario', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10"
                  placeholder={
                    form.nivel_academico === 'medio'
                      ? 'Ex.: Ciências Físicas e Biológicas, Informática'
                      : 'Ex.: Engenharia Informática'
                  }
                />
              </div>
            </div>

            {/* Summary */}
            <div className="bg-[#006c49]/5 dark:bg-[#006c49]/10 border border-[#006c49]/20 dark:border-[#006c49]/30 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-[#006c49] mb-3 flex items-center gap-2">
                <ClipboardList className="size-4" /> Resumo
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Nível:</dt>
                  <dd className="font-medium text-gray-800">{estrutura?.titulo || '—'}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Instituição:</dt>
                  <dd className="font-medium text-gray-800 truncate">{form.instituicao_ensino || '—'}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Fase:</dt>
                  <dd className="font-medium text-gray-800">
                    {(estrutura?.fases.find((f) => f.value === form.fase_academica) || {}).label || '—'}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">AEUPA-IB:</dt>
                  <dd className="font-medium text-gray-800">{AEUPA.find((a) => a.value === form.aeupa_ib)?.label || '—'}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Interesse:</dt>
                  <dd className="font-medium text-gray-800">{INTERESSE.find((i) => i.value === form.interesse_curso_longo)?.label || '—'}</dd>
                </div>
                {cursosTexto && (
                  <div className="flex gap-2">
                    <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Curso pretendido:</dt>
                    <dd className="font-medium text-gray-800 truncate">{cursosTexto}</dd>
                  </div>
                )}
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Horário:</dt>
                  <dd className="font-medium text-gray-800">{HORARIO.find((h) => h.value === form.horario_local)?.label || '—'}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-500 dark:text-gray-400 dark:text-gray-500 shrink-0">Oficinas:</dt>
                  <dd className="font-medium text-gray-800">
                    {form.oficinas_emp.length + form.oficinas_tec.length} selecionadas
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="sticky bottom-0 -mx-4 px-4 py-3 bg-gray-50/95 dark:bg-gray-800/95 backdrop-blur border-t border-gray-200 dark:border-gray-700 sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:border-0 flex items-center justify-between gap-3 pt-0 sm:pt-6 z-20">
          {step > 1 ? (
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors hover:bg-gray-50"
            >
              <ArrowLeft className="size-4" /> Voltar
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 dark:text-gray-500 hover:text-[#006c49] transition-colors"
            >
              <ArrowLeft className="size-4" /> Início
            </Link>
          )}

          {step < STEPS.length ? (
            <button
              key="nav-next"
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-full bg-[#006c49] px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d]"
            >
              Continuar <ChevronRight className="size-4" />
            </button>
          ) : (
            <button
              key="nav-submit"
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full bg-[#006c49] px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d] disabled:opacity-60"
            >
              {isLoading ? 'A submeter...' : 'Submeter inquérito'} <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      </form>

      <footer className="max-w-3xl mx-auto px-4 py-6 text-center text-xs text-gray-400 dark:text-gray-500">
        Academia Kamatambu · Inquérito de Diagnóstico Académico e Profissional · Icolo e Bengo
      </footer>
    </main>
  )
}