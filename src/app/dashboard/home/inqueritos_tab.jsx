'use client'

import { useState, useEffect } from 'react'
import { Search, Loader2, ClipboardList, Copy, Check, BarChart3, X, Trash2, AlertTriangle, ChevronLeft, ChevronRight, Share2, Users, TrendingUp, Filter, Link2 } from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

// Quantas respostas aparecem de cada vez (a lista pode chegar a milhares).
const POR_PAGINA = 25
const OPCOES_POR_PAGINA = [25, 50, 100]

const FASE_LABEL = {
  '1_2_ano': '1.º ou 2.º Ano',
  '3_4_ano': '3.º ou 4.º Ano',
  finalista: 'Finalista',
  recem_licenciado: 'Recém-licenciado',
}

const AEUPA_LABEL = {
  sim: 'Possui cartão',
  elegivel: 'Elegível',
  nao_associado: 'Não associado',
}

const INTERESSE_LABEL = {
  sim: 'Sim, muito',
  talvez: 'Talvez',
  nao: 'Não',
}

const AREA_LABEL = {
  admin_linguas: 'Admin & Línguas',
  tecnica_industrial: 'Técnica & Industrial',
}

const HORARIO_LABEL = {
  sabados_cacuaco: 'Sábados (Cacuaco)',
  dias_uteis_poslaboral: 'Dias úteis',
  campus: 'Campus',
}

// Le a resposta mesmo quando o servidor nao devolve JSON (ex.: rota antiga).
const lerResposta = async (response) => {
  const texto = await response.text()
  try {
    return JSON.parse(texto)
  } catch (e) {
    return { success: false, message: `O servidor respondeu ${response.status}. Reinicia o servidor (porta 4000) e tenta outra vez.` }
  }
}

export default function InqueritosTab() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [areaFilter, setAreaFilter] = useState('todas')
  const [interesseFilter, setInteresseFilter] = useState('todos')
  const [cursoFilter, setCursoFilter] = useState('todos')
  const [deletingId, setDeletingId] = useState(null)
  const [aEliminar, setAEliminar] = useState(null)
  const [pagina, setPagina] = useState(1)
  const [porPagina, setPorPagina] = useState(POR_PAGINA)
  const [links, setLinks] = useState([])
  const [linkName, setLinkName] = useState('')
  const [creatingLink, setCreatingLink] = useState(false)
  const [copiedLink, setCopiedLink] = useState(null)
  const [origem] = useState(() => (typeof window === 'undefined' ? '' : window.location.origin))

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(`${API_BASE_URL}/inquerito`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => lerResposta(r))
      .then((data) => {
        if (data.success) setRows(data.data || [])
        else setError(data.message || data.error || 'Erro ao carregar inquéritos')
      })
      .catch(() => setError('Erro ao carregar inquéritos'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(`${API_BASE_URL}/inquerito/links`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setLinks(data.data || [])
      })
      .catch(() => {})
  }, [])

  // Fecha a janela de confirmação com a tecla Escape.
  useEffect(() => {
    if (!aEliminar) return
    const onKey = (e) => {
      if (e.key === 'Escape' && !deletingId) setAEliminar(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aEliminar, deletingId])

  const linkDoInquerito = (uuid) => `${origem}/inquerito?ref=${uuid}`

  const criarLink = async () => {
    setCreatingLink(true)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/inquerito/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nome: linkName.trim() || 'Link de partilha' }),
      })
      const data = await lerResposta(response)
      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || `Erro ao criar link (${response.status})`)
      }
      setLinks((prev) => [data.data, ...prev])
      setLinkName('')
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Não foi possível ligar ao servidor. Confirma que o backend está a correr na porta 4000.' : err.message)
    } finally {
      setCreatingLink(false)
    }
  }

  const copiarLink = async (link) => {
    try {
      await navigator.clipboard.writeText(linkDoInquerito(link.uuid))
      setCopiedLink(link.uuid)
      setTimeout(() => setCopiedLink(null), 2000)
    } catch (e) {
      setError(`Não foi possível copiar. Copie manualmente: ${linkDoInquerito(link.uuid)}`)
    }
  }

  const nomesDosLinks = new Map(links.map((l) => [l.uuid, l.nome || 'Link de partilha']))

  const eliminar = async () => {
    const row = aEliminar
    if (!row) return
    setDeletingId(row.id)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/inquerito/${row.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await lerResposta(response)
      if (!response.ok || !data.success) throw new Error(data.message || data.error || 'Erro ao eliminar inquérito')
      setRows((prev) => prev.filter((r) => r.id !== row.id))
      setAEliminar(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const cursoNome = (v) => (v || '').trim().replace(/\s+/g, ' ')

  // Base para os indicadores: aplica só os filtros de área e de interesse.
  const baseFiltrada = rows.filter((r) => {
    if (areaFilter !== 'todas' && r.area_preferida !== areaFilter) return false
    if (interesseFilter !== 'todos' && r.interesse_curso_longo !== interesseFilter) return false
    return true
  })

  // Conta os cursos pretendidos, juntando nomes iguais escritos de outra forma.
  const mapaCursos = new Map()
  baseFiltrada.forEach((r) => {
    const nome = cursoNome(r.curso_pretendido)
    if (!nome) return
    const chave = nome.toLowerCase()
    const item = mapaCursos.get(chave) || { chave, nome, total: 0 }
    item.total += 1
    mapaCursos.set(chave, item)
  })
  const cursos = [...mapaCursos.values()].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome))
  const totalComCurso = cursos.reduce((s, c) => s + c.total, 0)
  const maxCurso = cursos.length ? cursos[0].total : 0

  const filtered = baseFiltrada.filter((r) => {
    if (cursoFilter !== 'todos' && cursoNome(r.curso_pretendido).toLowerCase() !== cursoFilter) return false
    if (!search.trim()) return true
    const t = search.toLowerCase()
    return (
      (r.nome || '').toLowerCase().includes(t) ||
      (r.instituicao_ensino || '').toLowerCase().includes(t) ||
      (r.whatsapp || '').toLowerCase().includes(t) ||
      (r.curso_universitario || '').toLowerCase().includes(t) ||
      (r.curso_pretendido || '').toLowerCase().includes(t)
    )
  })

  const temFiltros = areaFilter !== 'todas' || interesseFilter !== 'todos' || cursoFilter !== 'todos' || !!search.trim()

  const paginas = Math.max(1, Math.ceil(filtered.length / porPagina))
  const paginaAtual = Math.min(pagina, paginas)
  const visiveis = filtered.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)
  const irParaPagina = (p) => {
    const alvo = Math.min(Math.max(1, p), paginas)
    setPagina(alvo)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const limparFiltros = () => {
    setAreaFilter('todas')
    setInteresseFilter('todos')
    setCursoFilter('todos')
    setSearch('')
    setPagina(1)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-[#006c49] to-[#00a06d] p-4 text-white shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-gray-100 bg-white shadow-card/15">
              <ClipboardList className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold sm:text-xl lg:text-2xl">Inquéritos AEUPA-IB</h2>
              <p className="text-[10px] text-white/80 sm:text-xs lg:text-sm">
                Respostas dos estudantes universitários ao inquérito de diagnóstico
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white shadow-card/15 px-3 py-2">
            <Users className="size-4" />
            <span className="text-xs sm:text-sm">Respostas</span>
            <span className="text-lg font-bold leading-none sm:text-xl">{rows.length}</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#eceef0] bg-white p-3 shadow-sm sm:p-4">
        <div className="flex items-start gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#006c49]/10">
            <Share2 className="size-4 text-[#006c49]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#091426]">Links de partilha</h3>
            <p className="mt-0.5 text-[10px] text-[#45474c] sm:text-xs">
              Cada link tem um UUID próprio. Copia e envia. As respostas ficam ligadas ao link por onde entraram.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            placeholder="Nome do link (ex.: Turma de Sábado, WhatsApp AEUPA)"
            className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs text-gray-900 outline-none transition focus:border-[#006c49] focus:bg-white focus:ring-4 focus:ring-[#006c49]/10 sm:text-sm"
          />
          <button
            type="button"
            onClick={criarLink}
            disabled={creatingLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#006c49] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#005a3d] disabled:opacity-60 sm:text-sm"
          >
            {creatingLink ? <Loader2 className="size-3.5 animate-spin" /> : <Link2 className="size-3.5" />}
            {creatingLink ? 'A criar...' : 'Criar link'}
          </button>
        </div>

        {links.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-[#c5c6cd] bg-[#f7f9fb] px-3 py-4 text-center text-xs text-[#45474c]">
            Ainda não há links. Cria o primeiro link acima.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {links.map((l) => (
              <li
                key={l.uuid}
                className="rounded-xl border border-[#eceef0] bg-white p-3 transition hover:border-[#006c49]/40 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate text-xs font-semibold text-[#091426] sm:text-sm">
                    {l.nome || 'Link de partilha'}
                  </p>
                  <span className="shrink-0 rounded-full bg-[#006c49]/10 px-2 py-0.5 text-[10px] font-semibold text-[#006c49]">
                    {l.total || 0} {l.total === 1 ? 'resposta' : 'respostas'}
                  </span>
                </div>
                <p
                  className="mt-1 truncate rounded-md bg-[#f7f9fb] px-2 py-1 font-mono text-[10px] text-[#45474c]"
                  title={linkDoInquerito(l.uuid)}
                >
                  {linkDoInquerito(l.uuid)}
                </p>
                <button
                  type="button"
                  onClick={() => copiarLink(l)}
                  className={`mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition sm:text-xs ${
                    copiedLink === l.uuid
                      ? 'border-[#006c49] bg-[#006c49] text-white'
                      : 'border-[#c5c6cd] bg-white text-[#45474c] hover:bg-[#f7f9fb]'
                  }`}
                >
                  {copiedLink === l.uuid ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedLink === l.uuid ? 'Copiado' : 'Copiar link'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-[#eceef0] bg-white p-3 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#006c49]/10">
              <BarChart3 className="size-4 text-[#006c49]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#091426]">Cursos com maior aderência</h3>
              <p className="mt-0.5 text-[10px] text-[#45474c] sm:text-xs">
                {totalComCurso} de {baseFiltrada.length} respostas indicaram um curso
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#eceef0] bg-[#f7f9fb] p-3">
            <p className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#45474c] sm:text-[10px]">
              <ClipboardList className="size-3" /> Respostas
            </p>
            <p className="mt-0.5 text-xl font-bold text-[#091426] sm:text-2xl">{baseFiltrada.length}</p>
          </div>
          <div className="rounded-xl border border-[#eceef0] bg-[#f7f9fb] p-3">
            <p className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#45474c] sm:text-[10px]">
              <Check className="size-3" /> Com curso
            </p>
            <p className="mt-0.5 text-xl font-bold text-[#091426] sm:text-2xl">
              {totalComCurso}
              <span className="ml-1 text-[10px] font-medium text-[#45474c] sm:text-xs">
                ({baseFiltrada.length ? Math.round((totalComCurso * 100) / baseFiltrada.length) : 0}%)
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-[#eceef0] bg-[#f7f9fb] p-3">
            <p className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#45474c] sm:text-[10px]">
              <TrendingUp className="size-3" /> Cursos diferentes
            </p>
            <p className="mt-0.5 text-xl font-bold text-[#091426] sm:text-2xl">{cursos.length}</p>
          </div>
          <div className="rounded-xl border border-[#006c49]/25 bg-[#006c49]/10 p-3">
            <p className="text-[9px] uppercase tracking-wider text-[#006c49] sm:text-[10px]">Mais pedido</p>
            <p className="mt-0.5 truncate text-xs font-bold text-[#091426] sm:text-sm">
              {cursos.length ? cursos[0].nome : '—'}
            </p>
            <p className="text-[10px] text-[#45474c]">
              {cursos.length ? `${cursos[0].total} resposta(s)` : 'Sem dados'}
            </p>
          </div>
        </div>

        {cursos.length === 0 ? (
          <p className="mt-3 text-xs text-[#45474c]">
            Ainda ninguém indicou o curso pretendido. Os números aparecem aqui depois das respostas.
          </p>
        ) : (
          <ol className="mt-3 space-y-2">
            {cursos.map((c, i) => {
              const ativo = cursoFilter === c.chave
              const pct = totalComCurso ? Math.round((c.total * 100) / totalComCurso) : 0
              const nivel = pct >= 50 ? 'Muito pedido' : pct >= 25 ? 'Pedido' : 'Pouco pedido'
              return (
                <li key={c.chave}>
                  <button
                    type="button"
                    onClick={() => setCursoFilter(ativo ? 'todos' : c.chave)}
                    className={`w-full rounded-lg border px-2.5 py-2 text-left transition ${ativo ? 'border-[#006c49] bg-[#006c49]/10' : 'border-[#eceef0] hover:bg-[#f7f9fb]'}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${i === 0 ? 'bg-[#006c49] text-white' : 'bg-[#eceef0] text-[#45474c]'}`}>
                        {i + 1}
                      </span>
                      <span className="truncate text-xs sm:text-sm font-semibold text-[#091426]">{c.nome}</span>
                      <span className="ml-auto shrink-0 rounded-full bg-[#eceef0] px-2 py-0.5 text-[10px] font-medium text-[#45474c]">
                        {c.total} {c.total === 1 ? 'resposta' : 'respostas'}
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${i === 0 ? 'bg-[#006c49] text-white' : 'bg-[#006c49]/10 text-[#006c49]'}`}>
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-[#eceef0] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${i === 0 ? 'bg-[#006c49]' : 'bg-[#006c49]/50'}`}
                          style={{ width: `${maxCurso ? (c.total * 100) / maxCurso : 0}%` }}
                        />
                      </div>
                      <span className="w-24 shrink-0 text-right text-[10px] text-[#45474c]">{nivel}</span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      <div className="rounded-2xl border border-[#eceef0] bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#091426]">
        <Filter className="size-3.5 text-[#006c49]" /> Filtros
      </div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
        <select
          value={areaFilter}
          onChange={(e) => { setAreaFilter(e.target.value); setPagina(1) }}
          className="rounded-lg border border-[#c5c6cd] bg-white px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
        >
          <option value="todas">Todas as áreas</option>
          {Object.entries(AREA_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        <select
          value={interesseFilter}
          onChange={(e) => { setInteresseFilter(e.target.value); setPagina(1) }}
          className="rounded-lg border border-[#c5c6cd] bg-white px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
        >
          <option value="todos">Todo o interesse</option>
          {Object.entries(INTERESSE_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        <select
          value={cursoFilter}
          onChange={(e) => { setCursoFilter(e.target.value); setPagina(1) }}
          className="rounded-lg border border-[#c5c6cd] bg-white px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
        >
          <option value="todos">Todos os cursos</option>
          {cursos.map((c) => (
            <option key={c.chave} value={c.chave}>{c.nome} ({c.total})</option>
          ))}
        </select>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-3.5 sm:size-4 -translate-y-1/2 text-[#45474c]" />
          <input
            type="text"
            placeholder="Buscar por nome, instituição, WhatsApp, curso..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPagina(1) }}
            className="w-full rounded-xl border border-gray-200 bg-white py-1.5 pl-8 pr-3 text-xs text-gray-900 outline-none transition focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10 sm:py-2 sm:pl-10 sm:text-sm"
          />
        </div>

        {temFiltros && (
          <button
            type="button"
            onClick={limparFiltros}
            className="inline-flex items-center gap-1 rounded-lg border border-[#c5c6cd] bg-white px-2.5 py-1.5 sm:py-2 text-xs font-medium text-[#45474c] hover:bg-[#f7f9fb]"
          >
            <X className="size-3.5" /> Limpar
          </button>
        )}

        <span className="text-[10px] sm:text-xs text-[#45474c] sm:ml-auto">A mostrar {visiveis.length} de {filtered.length}</span>
      </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#eceef0] bg-white p-10 text-center">
          <Loader2 className="size-6 animate-spin mx-auto text-[#006c49]" />
          <p className="mt-2 text-xs text-[#45474c]">A carregar respostas...</p>
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c5c6cd] bg-white p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#f7f9fb]">
            <ClipboardList className="size-6 text-[#45474c]" />
          </div>
          <p className="mt-2 text-sm font-semibold text-[#091426]">
            {temFiltros ? 'Nenhum inquérito encontrado' : 'Nenhum inquérito registado'}
          </p>
          <p className="mt-0.5 text-xs text-[#45474c]">
            {temFiltros ? 'Tenta limpar os filtros ou mudar a busca.' : 'As respostas aparecem aqui quando alguém responder ao link.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eceef0] bg-white shadow-sm">
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full text-left text-[10px] sm:text-xs lg:text-sm">
              <thead className="sticky top-0 z-10 bg-[#f7f9fb] shadow-[0_1px_0_0_#eceef0]">
                <tr>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Data</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Estudante</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Instituição</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Fase</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">AEUPA-IB</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Oficinas EMP</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Oficinas TEC</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Interesse curso longo</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Área</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Curso pretendido</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Horário</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">WhatsApp</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Curso univ.</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Link</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c5c6cd]/50">
                {visiveis.map((r, i) => (
                  <tr key={r.id} className={`transition hover:bg-[#006c49]/5 ${i % 2 ? 'bg-[#f7f9fb]/60' : 'bg-white'}`}>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c] whitespace-nowrap">{(r.createdAt || '').substring(0, 10)}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#006c49]/10 text-[9px] font-bold uppercase text-[#006c49]">
                          {(r.nome || '?').trim().charAt(0) || '?'}
                        </span>
                        <span className="font-medium text-[#091426]">{r.nome || 'Sem nome'}</span>
                      </div>
                    </td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.instituicao_ensino}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2">
                      <span className="rounded-full bg-[#eceef0] px-2 py-0.5 text-[10px] font-medium text-[#45474c] whitespace-nowrap">
                        {FASE_LABEL[r.fase_academica] || r.fase_academica}
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{AEUPA_LABEL[r.aeupa_ib] || r.aeupa_ib}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.oficinas_emp || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.oficinas_tec || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                        r.interesse_curso_longo === 'sim'
                          ? 'bg-[#006c49]/10 text-[#006c49]'
                          : r.interesse_curso_longo === 'talvez'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-[#eceef0] text-[#45474c]'
                      }`}>
                        {INTERESSE_LABEL[r.interesse_curso_longo] || r.interesse_curso_longo}
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{AREA_LABEL[r.area_preferida] || r.area_preferida || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.curso_pretendido || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{HORARIO_LABEL[r.horario_local] || r.horario_local}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">
                      {r.whatsapp ? (
                        <a
                          href={`https://wa.me/${(r.whatsapp || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#006c49] hover:underline"
                        >
                          {r.whatsapp}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.curso_universitario || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 whitespace-nowrap">
                      {r.link_uuid ? (
                        <span className="rounded-full bg-[#006c49]/10 px-2 py-0.5 text-[10px] font-medium text-[#006c49]">
                          {nomesDosLinks.get(r.link_uuid) || 'Link apagado'}
                        </span>
                      ) : (
                        <span className="text-[#45474c]">—</span>
                      )}
                    </td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2">
                      <button
                        type="button"
                        onClick={() => setAEliminar(r)}
                        disabled={deletingId === r.id}
                        title="Eliminar inquérito"
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 text-[10px] font-semibold text-red-600 transition hover:bg-red-50 hover:border-red-300 disabled:opacity-50"
                      >
                        {deletingId === r.id ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eceef0] bg-[#f7f9fb] px-2 py-2 sm:px-3">
            <div className="flex items-center gap-2 text-[10px] text-[#45474c] sm:text-xs">
              <span>Por página</span>
              <select
                value={porPagina}
                onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(1) }}
                className="rounded-lg border border-[#c5c6cd] bg-white px-1.5 py-1 text-[10px] text-gray-900 outline-none focus:border-[#006c49] sm:text-xs"
              >
                {OPCOES_POR_PAGINA.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <span className="hidden sm:inline">Página {paginaAtual} de {paginas}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => irParaPagina(1)}
                disabled={paginaAtual === 1}
                className="hidden rounded-lg border border-[#c5c6cd] bg-white px-2 py-1 text-[10px] font-medium text-[#45474c] hover:bg-[#eceef0] disabled:opacity-40 sm:inline-flex"
              >
                Primeira
              </button>
              <button
                type="button"
                onClick={() => irParaPagina(paginaAtual - 1)}
                disabled={paginaAtual === 1}
                title="Página anterior"
                className="inline-flex items-center rounded-lg border border-[#c5c6cd] bg-white p-1.5 text-[#45474c] hover:bg-[#eceef0] disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <span className="px-1 text-[10px] font-semibold text-[#091426] sm:hidden">{paginaAtual}/{paginas}</span>
              <button
                type="button"
                onClick={() => irParaPagina(paginaAtual + 1)}
                disabled={paginaAtual === paginas}
                title="Página seguinte"
                className="inline-flex items-center rounded-lg border border-[#c5c6cd] bg-white p-1.5 text-[#45474c] hover:bg-[#eceef0] disabled:opacity-40"
              >
                <ChevronRight className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => irParaPagina(paginas)}
                disabled={paginaAtual === paginas}
                className="hidden rounded-lg border border-[#c5c6cd] bg-white px-2 py-1 text-[10px] font-medium text-[#45474c] hover:bg-[#eceef0] disabled:opacity-40 sm:inline-flex"
              >
                Última
              </button>
            </div>
          </div>
        </div>
      )}

      {aEliminar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => { if (!deletingId) setAEliminar(null) }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white shadow-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50">
              <AlertTriangle className="size-6 text-red-600" />
            </div>
            <h3 className="mt-3 text-center text-base font-bold text-[#091426]">Eliminar inquérito?</h3>
            <p className="mt-1 text-center text-xs leading-relaxed text-[#45474c] sm:text-sm">
              Vais eliminar a resposta de <strong>{aEliminar.nome || 'estudante sem nome'}</strong>.
              Esta ação não pode ser desfeita.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setAEliminar(null)}
                disabled={deletingId === aEliminar.id}
                className="flex-1 rounded-lg border border-[#c5c6cd] bg-white px-3 py-2 text-xs font-semibold text-[#45474c] hover:bg-[#f7f9fb] disabled:opacity-50 sm:text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={eliminar}
                disabled={deletingId === aEliminar.id}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 sm:text-sm"
              >
                {deletingId === aEliminar.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                {deletingId === aEliminar.id ? 'A eliminar...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
