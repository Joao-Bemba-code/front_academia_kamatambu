'use client'

import { useState, useEffect, useMemo } from 'react'
import { Search, Loader2, ClipboardList, Trash2, AlertTriangle, Phone, Users, TrendingUp, X } from 'lucide-react'
import { separarCursos, CURSOS_CONHECIDOS_PADRAO } from './inqueritos_tab'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

const ESTADO_LABEL = {
  novo: 'Novo',
  contactado: 'Contactado',
  inscrito: 'Inscrito',
  cancelado: 'Cancelado',
}

const lerResposta = async (response) => {
  const texto = await response.text()
  try {
    return JSON.parse(texto)
  } catch (e) {
    return { success: false, message: `O servidor respondeu ${response.status}.` }
  }
}

export default function PreinscricoesTab({ userTipo = 'admin' }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [cursoFilter, setCursoFilter] = useState('todos')
  const [deletingId, setDeletingId] = useState(null)
  const [aEliminar, setAEliminar] = useState(null)
  const [savingId, setSavingId] = useState(null)

  const souAdmin = userTipo === 'admin'

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(`${API_BASE_URL}/preinscricoes`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => lerResposta(r))
      .then((data) => {
        if (data.success) setRows(data.data || [])
        else setError(data.message || data.error || 'Erro ao carregar pré-inscrições')
      })
      .catch(() => setError('Erro ao carregar pré-inscrições'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!aEliminar) return
    const onKey = (e) => {
      if (e.key === 'Escape' && !deletingId) setAEliminar(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aEliminar, deletingId])

  // Cada curso escrito na pre-inscricao conta de forma independente.
  const cursosConhecidos = useMemo(() => {
    const extra = rows.flatMap((r) => separarCursos(r.curso_pretendido, CURSOS_CONHECIDOS_PADRAO))
    return [...new Set([...CURSOS_CONHECIDOS_PADRAO, ...extra])]
  }, [rows])

  const porCurso = useMemo(() => {
    const mapa = new Map()
    rows.forEach((r) => {
      const vistos = new Set()
      separarCursos(r.curso_pretendido, cursosConhecidos).forEach((nome) => {
        const chave = nome.toLowerCase()
        if (vistos.has(chave)) return
        vistos.add(chave)
        const item = mapa.get(chave) || { chave, nome, total: 0 }
        item.total += 1
        mapa.set(chave, item)
      })
    })
    return [...mapa.values()].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome))
  }, [rows, cursosConhecidos])

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase()
    return rows.filter((r) => {
      if (cursoFilter !== 'todos') {
        const cursos = separarCursos(r.curso_pretendido, cursosConhecidos).map((c) => c.toLowerCase())
        if (!cursos.includes(cursoFilter)) return false
      }
      if (!t) return true
      return (
        (r.nome || '').toLowerCase().includes(t) ||
        (r.whatsapp || '').toLowerCase().includes(t) ||
        (r.email || '').toLowerCase().includes(t) ||
        (r.curso_pretendido || '').toLowerCase().includes(t)
      )
    })
  }, [rows, search, cursoFilter, cursosConhecidos])

  const alterarEstado = async (row, estado) => {
    setSavingId(row.id)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/preinscricoes/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ estado }),
      })
      const data = await lerResposta(response)
      if (!response.ok || !data.success) throw new Error(data.message || 'Erro ao actualizar estado')
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, estado } : r)))
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingId(null)
    }
  }

  const eliminar = async () => {
    const row = aEliminar
    if (!row) return
    setDeletingId(row.id)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/preinscricoes/${row.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await lerResposta(response)
      if (!response.ok || !data.success) throw new Error(data.message || 'Erro ao eliminar pré-inscrição')
      setRows((prev) => prev.filter((r) => r.id !== row.id))
      setAEliminar(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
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
              <h2 className="text-lg font-bold sm:text-xl lg:text-2xl">Pré-inscrições</h2>
              <p className="text-[10px] text-white/80 sm:text-xs lg:text-sm">
                Pedidos de pré-inscrição feitos na página inicial do site
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white shadow-card/15 px-3 py-2">
            <Users className="size-4" />
            <span className="text-xs sm:text-sm">Pedidos</span>
            <span className="text-lg font-bold leading-none sm:text-xl">{rows.length}</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#eceef0] bg-white p-3 shadow-sm sm:p-4">
        <div className="flex items-start gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#006c49]/10">
            <TrendingUp className="size-4 text-[#006c49]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#091426]">Cursos mais pedidos</h3>
            <p className="mt-0.5 text-[10px] text-[#45474c] sm:text-xs">
              Clique num curso para filtrar a lista
            </p>
          </div>
        </div>

        {porCurso.length === 0 ? (
          <p className="mt-3 text-xs text-[#45474c]">Ainda não há pré-inscrições.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {porCurso.map((c) => {
              const ativo = cursoFilter === c.chave
              return (
                <button
                  key={c.chave}
                  type="button"
                  onClick={() => setCursoFilter(ativo ? 'todos' : c.chave)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    ativo
                      ? 'border-[#006c49] bg-[#006c49] text-white'
                      : 'border-[#eceef0] bg-[#f7f9fb] text-[#091426] hover:border-[#006c49]/40'
                  }`}
                >
                  {c.nome}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${ativo ? 'bg-white/20' : 'bg-[#006c49]/10 text-[#006c49]'}`}>
                    {c.total}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#45474c]" />
          <input
            type="text"
            placeholder="Buscar por nome, WhatsApp, email, curso..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-900 outline-none transition focus:border-[#006c49] focus:ring-4 focus:ring-[#006c49]/10 sm:text-sm"
          />
        </div>
        {cursoFilter !== 'todos' && (
          <button
            type="button"
            onClick={() => setCursoFilter('todos')}
            className="inline-flex items-center gap-1 self-start rounded-lg border border-[#c5c6cd] bg-white px-2.5 py-2 text-xs font-medium text-[#45474c] hover:bg-[#f7f9fb]"
          >
            <X className="size-3.5" /> Limpar filtro
          </button>
        )}
        <span className="text-xs text-[#45474c] sm:ml-auto">
          A mostrar {filtered.length} de {rows.length}
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#eceef0] bg-white p-10 text-center">
          <Loader2 className="mx-auto size-6 animate-spin text-[#006c49]" />
          <p className="mt-2 text-xs text-[#45474c]">A carregar pré-inscrições...</p>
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
            {rows.length ? 'Nenhuma pré-inscrição encontrada' : 'Nenhuma pré-inscrição registada'}
          </p>
          <p className="mt-0.5 text-xs text-[#45474c]">
            As pré-inscrições aparecem aqui quando alguém as enviar pelo site.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eceef0] bg-white shadow-sm">
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full text-left text-[10px] sm:text-xs lg:text-sm">
              <thead className="sticky top-0 z-10 bg-[#f7f9fb] shadow-[0_1px_0_0_#eceef0]">
                <tr>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Data</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Nome</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">WhatsApp</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Email</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Género</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">BI / NIF</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Nascimento</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Curso pretendido</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Observação</th>
                  <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Estado</th>
                  {souAdmin && <th className="px-2 py-2 font-medium uppercase tracking-wider text-[#45474c] sm:px-3 lg:px-4">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c5c6cd]/50">
                {filtered.map((r, i) => (
                  <tr key={r.id} className={`transition hover:bg-[#006c49]/5 ${i % 2 ? 'bg-[#f7f9fb]/60' : 'bg-white'}`}>
                    <td className="whitespace-nowrap px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">
                      {(r.createdAt || '').substring(0, 10)}
                    </td>
                    <td className="px-2 py-2 font-medium text-[#091426] sm:px-3 lg:px-4">{r.nome}</td>
                    <td className="px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">
                      {r.whatsapp ? (
                        <a
                          href={`https://wa.me/${(r.whatsapp || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#006c49] hover:underline"
                        >
                          <Phone className="size-3" /> {r.whatsapp}
                        </a>
                      ) : '—'}
                    </td>
                    <td className="px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">{r.email || '—'}</td>
                    <td className="px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">{r.genero || '—'}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">{r.bi || '—'}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">{r.data_nascimento ? String(r.data_nascimento).substring(0, 10) : '—'}</td>
                    <td className="px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">{r.curso_pretendido}</td>
                    <td className="max-w-[220px] px-2 py-2 text-[#45474c] sm:px-3 lg:px-4">{r.observacao || '—'}</td>
                    <td className="px-2 py-2 sm:px-3 lg:px-4">
                      <select
                        value={r.estado || 'novo'}
                        onChange={(e) => alterarEstado(r, e.target.value)}
                        disabled={savingId === r.id}
                        className="rounded-lg border border-[#c5c6cd] bg-white px-2 py-1 text-[10px] text-gray-900 outline-none focus:border-[#006c49] sm:text-xs"
                      >
                        {Object.entries(ESTADO_LABEL).map(([v, l]) => (
                          <option key={v} value={v}>{l}</option>
                        ))}
                      </select>
                    </td>
                    {souAdmin && (
                      <td className="px-2 py-2 sm:px-3 lg:px-4">
                        <button
                          type="button"
                          onClick={() => setAEliminar(r)}
                          disabled={deletingId === r.id}
                          title="Eliminar pré-inscrição"
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 text-[10px] font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === r.id ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aEliminar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => { if (!deletingId) setAEliminar(null) }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50">
              <AlertTriangle className="size-6 text-red-600" />
            </div>
            <h3 className="mt-3 text-center text-base font-bold text-[#091426]">Eliminar pré-inscrição?</h3>
            <p className="mt-1 text-center text-xs leading-relaxed text-[#45474c] sm:text-sm">
              Vais eliminar o pedido de <strong>{aEliminar.nome}</strong>. Esta ação não pode ser desfeita.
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
