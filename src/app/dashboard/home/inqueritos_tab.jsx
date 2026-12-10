'use client'

import { useState, useEffect } from 'react'
import { Search, Loader2, ClipboardList } from 'lucide-react'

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

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true
    const t = search.toLowerCase()
    return (
      (r.nome || '').toLowerCase().includes(t) ||
      (r.instituicao_ensino || '').toLowerCase().includes(t) ||
      (r.whatsapp || '').toLowerCase().includes(t) ||
      (r.curso_universitario || '').toLowerCase().includes(t)
    )
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#091426]">Inquéritos AEUPA-IB</h2>
          <p className="text-[10px] sm:text-xs lg:text-sm text-[#45474c] mt-0.5">Respostas dos estudantes universitários ao inquérito de diagnóstico</p>
        </div>
        <div className="text-sm text-[#45474c]">Total: <strong>{rows.length}</strong></div>
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-1/2 size-3.5 sm:size-4 -translate-y-1/2 text-[#45474c]" />
        <input
          type="text"
          placeholder="Buscar por nome, instituição, WhatsApp..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-[#c5c6cd] bg-white py-1.5 sm:py-2 pl-8 sm:pl-10 pr-3 text-xs sm:text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#006c49]/20 focus:border-[#006c49]"
        />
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
          Nenhum inquérito registado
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
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Horário</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">WhatsApp</th>
                  <th className="px-2 sm:px-3 lg:px-4 py-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-[#45474c]">Curso univ.</th>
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
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{HORARIO_LABEL[r.horario_local] || r.horario_local}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.whatsapp || '—'}</td>
                    <td className="px-2 sm:px-3 lg:px-4 py-2 text-[#45474c]">{r.curso_universitario || '—'}</td>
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
