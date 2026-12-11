'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, Loader2, ClipboardList, ExternalLink, Copy, Check, BarChart3, X, Trash2 } from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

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

export default function InqueritosTab() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState(false)
  const [areaFilter, setAreaFilter] = useState('todas')
  const [interesseFilter, setInteresseFilter] = useState('todos')
  const [cursoFilter, setCursoFilter] = useState('todos')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(`${API_BASE_URL}/inquerito`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setRows(data.data || [])
        else setError(data.message || 'Erro ao carregar inquéritos')
      })
      .catch(() => setError('Erro ao carregar inquéritos'))
      .finally(() => setLoading(false))
  }, [])

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/inquerito`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      setError('Não foi possível copiar o link. Copie manualmente: /inquerito')
    }
  }

  const eliminar = async (row) => {
    if (!window.confirm(`Eliminar o inquérito de ${row.nome || 'estudante sem nome'}? Esta ação não pode ser desfeita.`)) return
    setDeletingId(row.id)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/inquerito/${row.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || 'Erro ao eliminar inquérito')
      setRows((prev) => prev.filter((r) => r.id !== row.id))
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

  const limparFiltros = () => {
    setAreaFilter('todas')
    setInteresseFilter('todos')
    setCursoFilter('todos')
    setSearch('')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#091426]">Inquéritos AEUPA-IB</h2>
          <p className="text-[10px] sm:text-xs lg:text-sm text-[#45474c] mt-0.5">Respostas dos estudantes universitários ao inquérito de diagnóstico</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-[#45474c]">Total: <strong>{rows.length}</strong></div>
          <button
            type="button"
            onClick={copiarLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#c5c6cd] bg-white px-3 py-2 text-xs font-medium text-[#45474c] hover:bg-[#f7f9fb]"
          >
            {copied ? <Check className="size-3.5 text-[#006c49]" /> : <Copy className="size-3.5" />}
            {copied ? 'Copiado' : 'Copiar link'}
          </button>
          <Link
            href="/inquerito"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#006c49] px-3 py-2 text-xs font-semibold text-white hover:bg-[#005a3d]"
          >
            <ExternalLink className="size-3.5" /> Abrir inquérito
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-[#eceef0] bg-white shadow-sm p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#091426]">
            <BarChart3 className="size-4 text-[#006c49]" /> Cursos com maior aderência
          </h3>
          <span className="text-[10px] sm:text-xs text-[#45474c]">
            {totalComCurso} de {baseFiltrada.length} respostas indicaram um curso
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="rounded-lg bg-[#f7f9fb] p-2.5">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#45474c]">Respostas</p>
            <p className="text-lg sm:text-xl font-bold text-[#091426]">{baseFiltrada.length}</p>
          </div>
          <div className="rounded-lg bg-[#f7f9fb] p-2.5">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#45474c]">Com curso</p>
            <p className="text-lg sm:text-xl font-bold text-[#091426]">
              {totalComCurso}
              <span className="ml-1 text-[10px] sm:text-xs font-medium text-[#45474c]">
                ({baseFiltrada.length ? Math.round((totalComCurso * 100) / baseFiltrada.length) : 0}%)
              </span>
            </p>
          </div>
          <div className="rounded-lg bg-[#f7f9fb] p-2.5">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#45474c]">Cursos diferentes</p>
            <p className="text-lg sm:text-xl font-bold text-[#091426]">{cursos.length}</p>
          </div>
          <div className="rounded-lg bg-[#006c49]/10 p-2.5">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#006c49]">Mais pedido</p>
            <p className="text-xs sm:text-sm font-bold text-[#091426] truncate">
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

      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
        <select
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          className="rounded-lg border border-[#c5c6cd] bg-white px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
        >
          <option value="todas">Todas as áreas</option>
          {Object.entries(AREA_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        <select
          value={interesseFilter}
          onChange={(e) => setInteresseFilter(e.target.value)}
          className="rounded-lg border border-[#c5c6cd] bg-white px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
        >
          <option value="todos">Todo o interesse</option>
          {Object.entries(INTERESSE_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        <select
          value={cursoFilter}
          onChange={(e) => setCursoFilter(e.target.value)}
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
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[#c5c6cd] bg-white py-1.5 sm:py-2 pl-8 sm:pl-10 pr-3 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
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

        <span className="text-[10px] sm:text-xs text-[#45474c] sm:ml-auto">A mostrar {filtered.length} de {rows.length}</span>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#eceef0] bg-white p-8 text-center">
          <Loader2 className="size-6 animate-spin mx-auto text-[#006c49]" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#c5c6cd] bg-white p-8 text-center text-gray-500 text-sm">
          <ClipboardList className="size-8 mx-auto mb-2 text-gray-400" />
          {temFiltros ? 'Nenhum inquérito encontrado com estes filtros' : 'Nenhum inquérito registado'}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#eceef0] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px] sm:text-xs lg:text-sm">
              <thead className="bg-[#eceef0]">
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
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c5c6cd]/50">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f7f9fb]">
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c] whitespace-nowrap">{(r.createdAt || '').substring(0, 10)}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 font-medium text-[#091426]">{r.nome || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.instituicao_ensino}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{FASE_LABEL[r.fase_academica] || r.fase_academica}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{AEUPA_LABEL[r.aeupa_ib] || r.aeupa_ib}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.oficinas_emp || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.oficinas_tec || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{INTERESSE_LABEL[r.interesse_curso_longo] || r.interesse_curso_longo}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{AREA_LABEL[r.area_preferida] || r.area_preferida || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.curso_pretendido || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{HORARIO_LABEL[r.horario_local] || r.horario_local}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.whatsapp || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.curso_universitario || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2">
                      <button
                        type="button"
                        onClick={() => eliminar(r)}
                        disabled={deletingId === r.id}
                        title="Eliminar inquérito"
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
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
        </div>
      )}
    </div>
  )
}
