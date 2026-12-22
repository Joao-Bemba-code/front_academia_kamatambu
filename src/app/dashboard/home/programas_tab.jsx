'use client'

import { useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  Plus,
  Search,
  FileText,
  Download,
  FileDown,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  X,
  Loader2,
  BookOpen,
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  GraduationCap,
  Send,
  RotateCcw,
  ClipboardList,
  Layers,
  Target,
  UserRound,
} from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

const ESTADO_META = {
  pendente: {
    label: 'Pendente',
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    badgeColor: [254, 243, 199],
    textColor: [180, 83, 9],
    dot: 'bg-amber-500',
    icon: Clock,
    card: 'border-amber-200/70',
  },
  aprovado: {
    label: 'Aprovado',
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    badgeColor: [209, 250, 229],
    textColor: [4, 120, 87],
    dot: 'bg-emerald-500',
    icon: CheckCircle2,
    card: 'border-emerald-200/70',
  },
  rejeitado: {
    label: 'Rejeitado',
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    badgeColor: [255, 228, 230],
    textColor: [190, 18, 60],
    dot: 'bg-rose-500',
    icon: XCircle,
    card: 'border-rose-200/70',
  },
}

const FORM_VAZIO = {
  Codigo: '',
  Fase: '',
  Unidade: '',
  Emissao: '',
  Nome: '',
  Objetivo_Geral: '',
  Categoria: '',
  Carga_Horaria: '',
  Vagas: '',
  Periodo: '',
  Horario: '',
  Local: '',
  Nota_Minima: '',
  Equipa: '',
  Modulos: [],
}

function formatarData(valor) {
  if (!valor) return '—'
  const d = new Date(valor)
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' })
}

function getModulos(programa) {
  if (!programa) return []
  if (Array.isArray(programa.Modulos)) return programa.Modulos
  try {
    const parsed = JSON.parse(programa.Modulos || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function resumir(texto, limite = 150) {
  const t = String(texto || '').trim()
  if (!t) return ''
  return t.length > limite ? t.slice(0, limite).trimEnd() + '…' : t
}

// ============================================================
// PDF
// ============================================================
const PDF_CORES = {
  primary: [0, 108, 73],
  primaryLight: [233, 246, 241],
  primaryDark: [0, 78, 52],
  dark: [17, 24, 39],
  gray: [90, 104, 120],
  grayLight: [148, 163, 184],
  grayLighter: [222, 229, 236],
  white: [255, 255, 255],
  roseLight: [255, 241, 242],
  amberLight: [255, 251, 235],
}

const EMPRESA = {
  nome: 'GRUPO KAMATAMBU',
  linha: 'Direção Geral e Governança | Papel Carta Interno da Gerência',
  nif: 'NIF: 5001191497',
  arquivo: 'Arquivo: Gaveta 01 (G1-02) / Gaveta 02 (G2-04)',
  morada: 'Rua 22 de Janeiro, Junto ao SIAC Cacuaco, Luanda – Angola',
  contactos: 'T. +244 936 192 668  |  E. geral@kamatambu.com  |  www.kamatambu.com',
}

const PDF_MARGEM = 12

function juntar(...partes) {
  return partes
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .join(' | ')
}

async function getLogoBase64() {
  try {
    const res = await fetch('/LOGOTIPO 02.svg')
    const svg = await res.text()
    const canvas = document.createElement('canvas')
    const img = new Image()
    return new Promise((resolve) => {
      img.onload = () => {
        canvas.width = img.naturalWidth * 2
        canvas.height = img.naturalHeight * 2
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = () => resolve(null)
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)))
    })
  } catch {
    return null
  }
}

function desenharCabecalho(doc, programa, meta, logo) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM

  doc.setFillColor(...PDF_CORES.primary)
  doc.rect(0, 0, pageWidth, 2.4, 'F')

  let textoX = lm
  if (logo) {
    try {
      doc.addImage(logo, 'PNG', lm, 7, 18, 18)
      textoX = lm + 23
    } catch {
      textoX = lm
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...PDF_CORES.primary)
  doc.text(EMPRESA.nome, textoX, 12)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.2)
  doc.setTextColor(...PDF_CORES.gray)
  doc.text(EMPRESA.linha, textoX, 16)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.2)
  doc.setTextColor(...PDF_CORES.dark)
  doc.text(EMPRESA.nif, rm, 9, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...PDF_CORES.gray)
  doc.text(EMPRESA.arquivo, rm, 12.5, { align: 'right' })

  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...meta.textColor)
  doc.text(`Estado: ${meta.label}`, rm, 17, { align: 'right' })

  doc.setDrawColor(...PDF_CORES.primary)
  doc.setLineWidth(0.4)
  doc.line(lm, 27, rm, 27)
}

function desenharTitulo(doc, programa) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM
  const fase = String(programa.Fase || '').trim()
  const titulo = fase
    ? `PROGRAMA OFICIAL DE FORMAÇÃO — ${fase.toUpperCase()}`
    : 'PROGRAMA OFICIAL DE FORMAÇÃO'

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11.5)
  const cabeNumaLinha = doc.getTextWidth(titulo) <= rm - lm - 12

  const y = 31
  const h = cabeNumaLinha ? 12 : 15

  doc.setFillColor(...PDF_CORES.primaryLight)
  doc.roundedRect(lm, y, rm - lm, h, 1.5, 1.5, 'F')
  doc.setDrawColor(...PDF_CORES.primary)
  doc.setLineWidth(0.25)
  doc.roundedRect(lm, y, rm - lm, h, 1.5, 1.5, 'S')

  doc.setTextColor(...PDF_CORES.primaryDark)
  if (cabeNumaLinha) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11.5)
    doc.text(titulo, pageWidth / 2, y + 7.3, { align: 'center' })
  } else {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12.5)
    doc.text('PROGRAMA OFICIAL DE FORMAÇÃO', pageWidth / 2, y + 6.4, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...PDF_CORES.gray)
    doc.text(fase.toUpperCase(), pageWidth / 2, y + 11.6, { align: 'center' })
  }

  return y + h
}

function desenharLinhaCodigo(doc, programa, y) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM
  const h = 14

  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(...PDF_CORES.grayLighter)
  doc.setLineWidth(0.2)
  doc.roundedRect(lm, y, rm - lm, h, 1, 1, 'FD')

  const colunas = [
    ['Código', programa.Codigo],
    ['Unidade', programa.Unidade],
    ['Emissão', programa.Emissao],
  ]
  const largura = (rm - lm) / 3

  colunas.forEach(([label, valor], i) => {
    const x = lm + largura * i + 3
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(6.4)
    doc.setTextColor(...PDF_CORES.gray)
    doc.text(label.toUpperCase(), x, y + 4.6)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.3)
    doc.setTextColor(...PDF_CORES.dark)
    const linhas = doc.splitTextToSize(String(valor || '—'), largura - 6)
    doc.text(linhas.slice(0, 2), x, y + 8.8)
  })

  return y + h
}

function desenharDetalhes(doc, programa, y) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM

  const linhas = [
    ['Nome do Programa', programa.Nome || '—'],
    ['Objetivo Geral do Programa', programa.Objetivo_Geral],
    ['Categoria / Tipo', programa.Categoria],
    ['Carga Horária / N.º de Vagas', juntar(programa.Carga_Horaria, programa.Vagas)],
    ['Período / Horário / Local', juntar(programa.Periodo, programa.Horario, programa.Local)],
    ['Nota Mínima / Equipa', juntar(programa.Nota_Minima, programa.Equipa)],
  ].filter(([, valor]) => String(valor || '').trim() !== '')

  autoTable(doc, {
    startY: y,
    body: linhas,
    theme: 'grid',
    styles: {
      fontSize: 8.1,
      cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
      textColor: PDF_CORES.dark,
      lineColor: PDF_CORES.grayLighter,
      lineWidth: 0.15,
      valign: 'top',
    },
    columnStyles: {
      0: {
        cellWidth: 44,
        fontStyle: 'bold',
        fillColor: [248, 250, 252],
        textColor: PDF_CORES.primaryDark,
      },
      1: { cellWidth: rm - lm - 44 },
    },
    margin: { left: lm, right: PDF_MARGEM },
    didParseCell: (data) => {
      if (data.row.index === 0 && data.column.index === 1) {
        data.cell.styles.fontStyle = 'bold'
      }
    },
  })

  return doc.lastAutoTable.finalY
}

function desenharTituloSeccao(doc, texto, y) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM
  const h = 8

  doc.setFillColor(...PDF_CORES.primaryLight)
  doc.rect(lm, y, rm - lm, h, 'F')
  doc.setFillColor(...PDF_CORES.primary)
  doc.rect(lm, y, 2.4, h, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.2)
  doc.setTextColor(...PDF_CORES.primaryDark)
  doc.text(String(texto || '').toUpperCase(), lm + 5, y + 5.4)

  return y + h
}

function desenharParecer(doc, programa, y) {
  const meta = ESTADO_META[programa.Estado] || ESTADO_META.pendente
  const semDados =
    programa.Estado === 'pendente' &&
    !programa.Decidido_Por &&
    !programa.Motivo

  if (semDados) return y

  const pageHeight = doc.internal.pageSize.getHeight()
  if (y > pageHeight - 58) {
    doc.addPage()
    y = 18
  }

  y += 5
  y = desenharTituloSeccao(doc, 'Parecer e Decisão', y)

  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM

  const info = [`Estado: ${meta.label}`]
  if (programa.Decidido_Por) info.push(`Decidido por: ${programa.Decidido_Por}`)
  if (programa.Decidido_Em) info.push(`Data: ${formatarData(programa.Decidido_Em)}`)
  if (programa.Motivo) info.push(`Motivo: ${programa.Motivo}`)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.1)
  doc.setTextColor(...PDF_CORES.dark)
  const texto = doc.splitTextToSize(info.join('\n'), rm - lm - 6)
  const h = texto.length * 4.1 + 5

  doc.setFillColor(
    ...(programa.Estado === 'rejeitado' ? PDF_CORES.roseLight : PDF_CORES.primaryLight)
  )
  doc.roundedRect(lm, y, rm - lm, h, 1, 1, 'F')
  doc.text(texto, lm + 3, y + 5)

  return y + h
}

function desenharHomologacao(doc, programa, y) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM

  if (y > pageHeight - 48) {
    doc.addPage()
    y = 18
  }

  y += 8
  const meio = (lm + rm) / 2

  doc.setDrawColor(...PDF_CORES.grayLight)
  doc.setLineWidth(0.25)
  doc.line(lm, y, meio - 8, y)
  doc.line(meio + 8, y, rm, y)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.6)
  doc.setTextColor(...PDF_CORES.dark)
  doc.text('Homologação Gerência Geral', lm, y + 4.4)
  doc.text('Coordenação UN-02', meio + 8, y + 4.4)

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...PDF_CORES.gray)
  const data = programa.Emissao || formatarData(programa.createdAt)
  doc.text(`Data: ${data}`, lm, y + 9.4)

  return y + 12
}

function desenharRodapes(doc, programa) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const total = doc.internal.getNumberOfPages()

  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i)

    if (i > 1) {
      doc.setFillColor(...PDF_CORES.primary)
      doc.rect(0, 0, pageWidth, 1.2, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.2)
      doc.setTextColor(...PDF_CORES.primary)
      doc.text('PROGRAMA OFICIAL DE FORMAÇÃO', PDF_MARGEM, 8)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...PDF_CORES.gray)
      const nome = doc.splitTextToSize(String(programa.Nome || ''), pageWidth - 90)[0] || ''
      doc.text(nome, pageWidth - PDF_MARGEM, 8, { align: 'right' })

      doc.setDrawColor(...PDF_CORES.grayLighter)
      doc.setLineWidth(0.15)
      doc.line(PDF_MARGEM, 10.5, pageWidth - PDF_MARGEM, 10.5)
    }

    doc.setDrawColor(...PDF_CORES.grayLighter)
    doc.setLineWidth(0.2)
    doc.line(PDF_MARGEM, pageHeight - 15, pageWidth - PDF_MARGEM, pageHeight - 15)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.8)
    doc.setTextColor(...PDF_CORES.gray)
    doc.text(EMPRESA.morada, PDF_MARGEM, pageHeight - 10.5)
    doc.text(EMPRESA.contactos, PDF_MARGEM, pageHeight - 7)

    doc.setFont('helvetica', 'bold')
    doc.text(`Página ${i} de ${total}`, pageWidth - PDF_MARGEM, pageHeight - 8.5, { align: 'right' })
  }
}

async function gerarPlanoPDF(programa) {
  const doc = new jsPDF('portrait', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM
  const logo = await getLogoBase64()
  const meta = ESTADO_META[programa.Estado] || ESTADO_META.pendente

  desenharCabecalho(doc, programa, meta, logo)

  let y = desenharTitulo(doc, programa)
  y += 4
  y = desenharLinhaCodigo(doc, programa, y)
  y += 3
  y = desenharDetalhes(doc, programa, y)

  y += 7
  const pageHeight = doc.internal.pageSize.getHeight()
  if (y > pageHeight - 45) {
    doc.addPage()
    y = 18
  }
  y = desenharTituloSeccao(
    doc,
    'Estrutura Modular, Objetivos Específicos e Competências Finais',
    y
  )
  y += 2

  const modulos = getModulos(programa)
  autoTable(doc, {
    startY: y,
    head: [[
      'Módulo / Datas',
      'Duração',
      'Objetivo Específico do Módulo',
      'O que o Formando Poderá Fazer no Fim',
    ]],
    body: modulos.length
      ? modulos.map((m, i) => [
          `Módulo ${String(i + 1).padStart(2, '0')}: ${m.Nome || '—'}${
            m.Datas ? `\n${m.Datas}` : ''
          }`,
          m.Duracao || '—',
          m.Objetivo_Especifico || '—',
          m.Competencias || '—',
        ])
      : [['—', '—', '—', '—']],
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      textColor: PDF_CORES.dark,
      lineColor: PDF_CORES.grayLighter,
      lineWidth: 0.15,
      valign: 'top',
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: PDF_CORES.primaryDark,
      textColor: PDF_CORES.white,
      fontStyle: 'bold',
      fontSize: 7.4,
      halign: 'left',
    },
    alternateRowStyles: { fillColor: [246, 250, 248] },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold' },
      1: { cellWidth: 18, halign: 'center' },
      2: { cellWidth: 60 },
      3: { cellWidth: 66 },
    },
    margin: { left: lm, right: PDF_MARGEM, top: 16, bottom: 20 },
  })

  y = doc.lastAutoTable.finalY
  y = desenharParecer(doc, programa, y)
  y = desenharHomologacao(doc, programa, y)

  desenharRodapes(doc, programa)

  const nome = String(programa.Nome || 'plano').replace(/[^\w\-]+/g, '_').slice(0, 60)
  doc.save(`Programa_Formacao_${nome}.pdf`)
}

function desenharRodapesRelatorio(doc, subtitulo) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const total = doc.internal.getNumberOfPages()

  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i)

    if (i > 1) {
      doc.setFillColor(...PDF_CORES.primary)
      doc.rect(0, 0, pageWidth, 1.2, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.2)
      doc.setTextColor(...PDF_CORES.primary)
      doc.text('RELATÓRIO DE PLANOS DE FORMAÇÃO', PDF_MARGEM, 8)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...PDF_CORES.gray)
      const linha = doc.splitTextToSize(String(subtitulo || ''), pageWidth - 110)[0] || ''
      doc.text(linha, pageWidth - PDF_MARGEM, 8, { align: 'right' })

      doc.setDrawColor(...PDF_CORES.grayLighter)
      doc.setLineWidth(0.15)
      doc.line(PDF_MARGEM, 10.5, pageWidth - PDF_MARGEM, 10.5)
    }

    doc.setDrawColor(...PDF_CORES.grayLighter)
    doc.setLineWidth(0.2)
    doc.line(PDF_MARGEM, pageHeight - 15, pageWidth - PDF_MARGEM, pageHeight - 15)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.8)
    doc.setTextColor(...PDF_CORES.gray)
    doc.text(EMPRESA.morada, PDF_MARGEM, pageHeight - 10.5)
    doc.text(EMPRESA.contactos, PDF_MARGEM, pageHeight - 7)

    doc.setFont('helvetica', 'bold')
    doc.text(`Página ${i} de ${total}`, pageWidth - PDF_MARGEM, pageHeight - 8.5, { align: 'right' })
  }
}

async function gerarRelatorioPlanosPDF(planos, contexto) {
  const doc = new jsPDF('portrait', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const lm = PDF_MARGEM
  const rm = pageWidth - PDF_MARGEM
  const logo = await getLogoBase64()
  const agora = new Date()
  const dataGeracao = agora.toLocaleString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  desenharCabecalho(doc, {}, { label: 'Relatório', textColor: PDF_CORES.primary }, logo)

  // Faixa de título
  const bannerY = 31
  doc.setFillColor(...PDF_CORES.primaryLight)
  doc.roundedRect(lm, bannerY, rm - lm, 16, 1.5, 1.5, 'F')
  doc.setDrawColor(...PDF_CORES.primary)
  doc.setLineWidth(0.25)
  doc.roundedRect(lm, bannerY, rm - lm, 16, 1.5, 1.5, 'S')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12.5)
  doc.setTextColor(...PDF_CORES.primaryDark)
  doc.text('RELATÓRIO GERAL DE PLANOS DE FORMAÇÃO', pageWidth / 2, bannerY + 6.8, { align: 'center' })
  const totalModulos = planos.reduce((soma, p) => soma + getModulos(p).length, 0)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.4)
  doc.setTextColor(...PDF_CORES.gray)
  doc.text(
    `${contexto}  •  ${planos.length} plano${planos.length === 1 ? '' : 's'}  •  ${totalModulos} módulo${totalModulos === 1 ? '' : 's'}  •  Gerado em ${dataGeracao}`,
    pageWidth / 2,
    bannerY + 12.2,
    { align: 'center' }
  )

  let y = bannerY + 16 + 5

  // Cartões de resumo
  const contagem = { aprovado: 0, pendente: 0, rejeitado: 0 }
  planos.forEach((p) => {
    if (contagem[p.Estado] !== undefined) contagem[p.Estado] += 1
  })
  const cartoes = [
    { label: 'Total de Planos', valor: planos.length, cor: PDF_CORES.primary, fundo: PDF_CORES.primaryLight },
    { label: 'Aprovados', valor: contagem.aprovado, cor: [4, 120, 87], fundo: [209, 250, 229] },
    { label: 'Pendentes', valor: contagem.pendente, cor: [180, 83, 9], fundo: [254, 243, 199] },
    { label: 'Rejeitados', valor: contagem.rejeitado, cor: [190, 18, 60], fundo: [255, 228, 230] },
  ]
  const espaco = 3
  const larguraCartao = (rm - lm - espaco * 3) / 4
  const alturaCartao = 16
  cartoes.forEach((c, i) => {
    const x = lm + i * (larguraCartao + espaco)
    doc.setFillColor(...c.fundo)
    doc.roundedRect(x, y, larguraCartao, alturaCartao, 1.2, 1.2, 'F')
    doc.setFillColor(...c.cor)
    doc.rect(x, y + 2, 1.4, alturaCartao - 4, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(6.2)
    doc.setTextColor(...PDF_CORES.gray)
    doc.text(c.label.toUpperCase(), x + 4.2, y + 5.2)
    doc.setFontSize(15)
    doc.setTextColor(...c.cor)
    doc.text(String(c.valor), x + 4.2, y + 12.6)
  })
  y += alturaCartao + 6

  // Distribuição por categoria
  const grupos = new Map()
  planos.forEach((p) => {
    const chave = String(p.Categoria || '').trim() || 'Sem categoria'
    grupos.set(chave, (grupos.get(chave) || 0) + 1)
  })
  const categorias = Array.from(grupos.entries()).sort((a, b) => b[1] - a[1])
  if (categorias.length > 0) {
    y = desenharTituloSeccao(doc, 'Planos por Categoria / Tipo', y)
    y += 1.5
    autoTable(doc, {
      startY: y,
      head: [['Categoria / Tipo', 'Planos', 'Peso']],
      body: categorias.slice(0, 8).map(([nome, qtd]) => [
        nome,
        String(qtd),
        `${Math.round((qtd / planos.length) * 100)}%`,
      ]),
      theme: 'grid',
      styles: { fontSize: 7.2, cellPadding: 1.8, textColor: PDF_CORES.dark, lineColor: PDF_CORES.grayLighter, lineWidth: 0.15, valign: 'middle' },
      headStyles: { fillColor: PDF_CORES.primary, textColor: PDF_CORES.white, fontStyle: 'bold', fontSize: 7.1, halign: 'left' },
      alternateRowStyles: { fillColor: [246, 250, 248] },
      columnStyles: {
        0: { cellWidth: 116 },
        1: { cellWidth: 30, halign: 'center', fontStyle: 'bold' },
        2: { cellWidth: rm - lm - 146, halign: 'center' },
      },
      margin: { left: lm, right: PDF_MARGEM, top: 16, bottom: 20 },
    })
    y = doc.lastAutoTable.finalY + 6
    if (categorias.length > 8) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.6)
      doc.setTextColor(...PDF_CORES.gray)
      doc.text(`+ ${categorias.length - 8} outra(s) categoria(s) não listada(s)`, lm, y - 4)
      y += 1
    }
  }

  // Mapa geral
  if (y > pageHeight - 42) {
    doc.addPage()
    y = 18
  }
  y = desenharTituloSeccao(doc, 'Mapa Geral dos Planos', y)
  y += 1.5
  autoTable(doc, {
    startY: y,
    head: [[
      '#',
      'Código',
      'Nome do Plano',
      'Categoria',
      'Unidade',
      'Carga',
      'Mód.',
      'Estado',
    ]],
    body: planos.map((p, i) => [
      String(i + 1),
      p.Codigo || '—',
      p.Nome || '—',
      p.Categoria || '—',
      p.Unidade || '—',
      p.Carga_Horaria || '—',
      String(getModulos(p).length),
      (ESTADO_META[p.Estado] || ESTADO_META.pendente).label,
    ]),
    theme: 'grid',
    styles: { fontSize: 6.9, cellPadding: 1.7, textColor: PDF_CORES.dark, lineColor: PDF_CORES.grayLighter, lineWidth: 0.15, valign: 'middle', overflow: 'linebreak' },
    headStyles: { fillColor: PDF_CORES.primaryDark, textColor: PDF_CORES.white, fontStyle: 'bold', fontSize: 6.8, halign: 'left' },
    alternateRowStyles: { fillColor: [246, 250, 248] },
    columnStyles: {
      0: { cellWidth: 7, halign: 'center', textColor: PDF_CORES.gray },
      1: { cellWidth: 21, fontStyle: 'bold' },
      2: { cellWidth: 51, fontStyle: 'bold' },
      3: { cellWidth: 32 },
      4: { cellWidth: 27 },
      5: { cellWidth: 16, halign: 'center' },
      6: { cellWidth: 10, halign: 'center' },
      7: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 7) {
        const programa = planos[data.row.index]
        const meta = ESTADO_META[programa?.Estado] || ESTADO_META.pendente
        data.cell.styles.textColor = meta.textColor
      }
    },
    margin: { left: lm, right: PDF_MARGEM, top: 16, bottom: 20 },
  })
  y = doc.lastAutoTable.finalY + 7

  // Detalhe de cada plano
  planos.forEach((programa, indice) => {
    const meta = ESTADO_META[programa.Estado] || ESTADO_META.pendente

    if (y > pageHeight - 52) {
      doc.addPage()
      y = 18
    }

    // Barra do plano
    const nome = `${String(indice + 1).padStart(2, '0')} · ${String(programa.Nome || 'Plano de formação')}`
    const nomeCurto = nome.length > 82 ? nome.slice(0, 80).trimEnd() + '…' : nome
    const barraH = 8.5
    doc.setFillColor(...PDF_CORES.primaryDark)
    doc.roundedRect(lm, y, rm - lm, barraH, 1, 1, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(...PDF_CORES.white)
    doc.text(nomeCurto, lm + 3.5, y + 5.6)
    const estadoTexto = meta.label.toUpperCase()
    doc.setFontSize(6.2)
    const larguraEstado = doc.getTextWidth(estadoTexto) + 5
    doc.setFillColor(...PDF_CORES.white)
    doc.roundedRect(rm - larguraEstado - 2.5, y + 2, larguraEstado, 4.5, 0.8, 0.8, 'F')
    doc.setTextColor(...meta.textColor)
    doc.text(estadoTexto, rm - 2.5 - larguraEstado / 2, y + 5.15, { align: 'center' })
    y += barraH + 1.5

    // Dados do plano
    const linhas = [
      ['Objetivo Geral', programa.Objetivo_Geral],
      ['Categoria / Tipo', programa.Categoria],
      ['Carga / Vagas', juntar(programa.Carga_Horaria, programa.Vagas)],
      ['Período / Horário / Local', juntar(programa.Periodo, programa.Horario, programa.Local)],
      ['Nota Mínima / Equipa', juntar(programa.Nota_Minima, programa.Equipa)],
      ['Emissão / Unidade', juntar(programa.Emissao, programa.Unidade)],
      ['Criado por', juntar(programa.Criado_Por, formatarData(programa.createdAt))],
    ]
    if (programa.Estado !== 'pendente' || programa.Decidido_Por || programa.Motivo) {
      linhas.push([
        'Parecer',
        juntar(
          `Estado: ${meta.label}`,
          programa.Decidido_Por ? `Decidido por: ${programa.Decidido_Por}` : '',
          programa.Decidido_Em ? `Data: ${formatarData(programa.Decidido_Em)}` : '',
          programa.Motivo ? `Motivo: ${programa.Motivo}` : ''
        ),
      ])
    }

    autoTable(doc, {
      startY: y,
      body: linhas.filter(([, valor]) => String(valor || '').trim() !== ''),
      theme: 'grid',
      styles: { fontSize: 7.3, cellPadding: { top: 1.5, right: 2.2, bottom: 1.5, left: 2.2 }, textColor: PDF_CORES.dark, lineColor: PDF_CORES.grayLighter, lineWidth: 0.15, valign: 'top' },
      columnStyles: {
        0: { cellWidth: 40, fontStyle: 'bold', fillColor: [248, 250, 252], textColor: PDF_CORES.primaryDark },
        1: { cellWidth: rm - lm - 40 },
      },
      margin: { left: lm, right: PDF_MARGEM, top: 16, bottom: 20 },
    })
    y = doc.lastAutoTable.finalY + 2

    // Módulos do plano
    const modulos = getModulos(programa)
    if (modulos.length > 0) {
      autoTable(doc, {
        startY: y,
        head: [['Módulo / Datas', 'Duração', 'Objetivo Específico e Competências Finais']],
        body: modulos.map((m, i) => {
          const competencias = [
            m.Objetivo_Especifico ? `Objetivo: ${m.Objetivo_Especifico}` : '',
            m.Competencias ? `Competências: ${m.Competencias}` : '',
          ]
            .filter(Boolean)
            .join('\n')
          return [
            `Módulo ${String(i + 1).padStart(2, '0')}: ${m.Nome || '—'}${m.Datas ? `\n${m.Datas}` : ''}`,
            m.Duracao || '—',
            competencias || '—',
          ]
        }),
        theme: 'grid',
        styles: { fontSize: 6.9, cellPadding: 1.6, textColor: PDF_CORES.dark, lineColor: PDF_CORES.grayLighter, lineWidth: 0.15, valign: 'top', overflow: 'linebreak' },
        headStyles: { fillColor: PDF_CORES.primary, textColor: PDF_CORES.white, fontStyle: 'bold', fontSize: 6.8, halign: 'left' },
        alternateRowStyles: { fillColor: [246, 250, 248] },
        columnStyles: {
          0: { cellWidth: 44, fontStyle: 'bold' },
          1: { cellWidth: 17, halign: 'center' },
          2: { cellWidth: rm - lm - 61 },
        },
        margin: { left: lm, right: PDF_MARGEM, top: 16, bottom: 20 },
      })
      y = doc.lastAutoTable.finalY
    } else {
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(7)
      doc.setTextColor(...PDF_CORES.gray)
      doc.text('Sem módulos definidos para este plano.', lm + 1, y + 4)
      y += 5
    }

    y += 7
  })

  desenharRodapesRelatorio(doc, contexto)

  const dataArquivo = agora.toISOString().slice(0, 10)
  doc.save(`Relatorio_Planos_Formacao_${dataArquivo}.pdf`)
}

// ============================================================
// Componente
// ============================================================
export default function ProgramasTab({
  programas = [],
  loading = false,
  userTipo = 'admin',
  userNome = '',
  userId = null,
  onRefresh,
  showToast,
}) {
  const [search, setSearch] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(FORM_VAZIO)
  const [saving, setSaving] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [rejeitando, setRejeitando] = useState(null)
  const [aEliminar, setAEliminar] = useState(null)
  const [aEliminarLoading, setAEliminarLoading] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [aprovandoId, setAprovandoId] = useState(null)
  const [aGerarPDF, setAGerarPDF] = useState(null)
  const [aGerarRelatorio, setAGerarRelatorio] = useState(false)

  const podeCriar = ['admin', 'pedagogico', 'formador'].includes(userTipo)
  const podeDecidir = ['admin', 'pedagogico'].includes(userTipo)
  const souAdmin = userTipo === 'admin'

  const podeEditar = (p) => {
    if (!p) return false
    if (souAdmin) return true
    return Number(p.Autor_Id) === Number(userId)
  }

  const contar = useMemo(() => {
    const base = { todos: programas.length, pendente: 0, aprovado: 0, rejeitado: 0 }
    for (const p of programas) {
      if (base[p.Estado] !== undefined) base[p.Estado] += 1
    }
    return base
  }, [programas])

  const lista = useMemo(() => {
    const termo = search.trim().toLowerCase()
    return programas
      .filter((p) => (filtro === 'todos' ? true : p.Estado === filtro))
      .filter((p) => {
        if (!termo) return true
        return [p.Nome, p.Codigo, p.Unidade, p.Categoria, p.Criado_Por, p.Fase]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(termo))
      })
  }, [programas, filtro, search])

  async function api(endpoint, options = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : ''
    const res = await fetch(`${API_BASE_URL}/api${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    })
    if (res.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/auth/login'
      return { success: false, message: 'Sessão expirada' }
    }
    const contentType = res.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) {
      return { success: false, message: 'Resposta inválida do servidor' }
    }
    return res.json()
  }

  function abrirNovo() {
    setEditing(null)
    setForm({ ...FORM_VAZIO, Modulos: [] })
    setFormOpen(true)
  }

  function abrirEdicao(programa) {
    setEditing(programa)
    setForm({
      Codigo: programa.Codigo || '',
      Fase: programa.Fase || '',
      Unidade: programa.Unidade || '',
      Emissao: programa.Emissao || '',
      Nome: programa.Nome || '',
      Objetivo_Geral: programa.Objetivo_Geral || '',
      Categoria: programa.Categoria || '',
      Carga_Horaria: programa.Carga_Horaria || '',
      Vagas: programa.Vagas || '',
      Periodo: programa.Periodo || '',
      Horario: programa.Horario || '',
      Local: programa.Local || '',
      Nota_Minima: programa.Nota_Minima || '',
      Equipa: programa.Equipa || '',
      Modulos: getModulos(programa).map((m) => ({ ...m })),
    })
    setFormOpen(true)
  }

  function atualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  function atualizarModulo(index, campo, valor) {
    setForm((f) => {
      const modulos = [...f.Modulos]
      modulos[index] = { ...modulos[index], [campo]: valor }
      return { ...f, Modulos: modulos }
    })
  }

  function adicionarModulo() {
    setForm((f) => ({
      ...f,
      Modulos: [...f.Modulos, { Nome: '', Datas: '', Duracao: '', Objetivo_Especifico: '', Competencias: '' }],
    }))
  }

  function removerModulo(index) {
    setForm((f) => ({ ...f, Modulos: f.Modulos.filter((_, i) => i !== index) }))
  }

  async function guardar(e) {
    e.preventDefault()
    if (!form.Nome.trim()) {
      showToast?.('O nome do plano é obrigatório', 'error')
      return
    }
    if (!form.Objetivo_Geral.trim()) {
      showToast?.('O objetivo geral é obrigatório', 'error')
      return
    }

    setSaving(true)
    try {
      const payload = {
        ...form,
        Modulos: form.Modulos.filter((m) => (m.Nome || '').trim() || (m.Datas || '').trim() || (m.Objetivo_Especifico || '').trim()),
      }
      const resultado = editing
        ? await api(`/programas/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await api('/programas', { method: 'POST', body: JSON.stringify(payload) })

      if (resultado.success) {
        showToast?.(
          editing ? 'Plano atualizado com sucesso' : 'Plano submetido para aprovação',
          'success'
        )
        setFormOpen(false)
        setEditing(null)
        await onRefresh?.()
      } else {
        showToast?.(resultado.message || 'Erro ao guardar o plano', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast?.('Erro ao guardar o plano', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function decidir(programa, estado, motivoTexto = '') {
    if (estado === 'rejeitado' && !motivoTexto.trim()) {
      showToast?.('Escreve o motivo da rejeição', 'error')
      return
    }
    setAprovandoId(programa.id)
    try {
      const resultado = await api(`/programas/${programa.id}/decidir`, {
        method: 'PUT',
        body: JSON.stringify({ estado, motivo: motivoTexto }),
      })
      if (resultado.success) {
        showToast?.(estado === 'aprovado' ? 'Plano aprovado' : 'Plano rejeitado', 'success')
        setRejeitando(null)
        setMotivo('')
        setViewing(null)
        await onRefresh?.()
      } else {
        showToast?.(resultado.message || 'Erro ao decidir', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast?.('Erro ao decidir', 'error')
    } finally {
      setAprovandoId(null)
    }
  }

  async function eliminar() {
    if (!aEliminar) return
    setAEliminarLoading(true)
    try {
      const resultado = await api(`/programas/${aEliminar.id}`, { method: 'DELETE' })
      if (resultado.success) {
        showToast?.('Plano eliminado', 'success')
        setAEliminar(null)
        await onRefresh?.()
      } else {
        showToast?.(resultado.message || 'Erro ao eliminar', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast?.('Erro ao eliminar', 'error')
    } finally {
      setAEliminarLoading(false)
    }
  }

  async function baixarPDF(programa) {
    setAGerarPDF(programa.id)
    try {
      await gerarPlanoPDF(programa)
    } catch (err) {
      console.error(err)
      showToast?.('Erro ao gerar o PDF', 'error')
    } finally {
      setAGerarPDF(null)
    }
  }

  async function baixarRelatorio() {
    if (!lista.length) {
      showToast?.('Não há planos para incluir no relatório', 'warning')
      return
    }
    setAGerarRelatorio(true)
    try {
      const contextoFiltro =
        filtro === 'todos'
          ? 'Todos os estados'
          : `Estado: ${(ESTADO_META[filtro] || ESTADO_META.pendente).label}`
      const contextoPesquisa = search.trim() ? `  •  Pesquisa: "${search.trim()}"` : ''
      await gerarRelatorioPlanosPDF(lista, `${contextoFiltro}${contextoPesquisa}`)
      showToast?.('Relatório PDF gerado com sucesso', 'success')
    } catch (err) {
      console.error(err)
      showToast?.('Erro ao gerar o relatório PDF', 'error')
    } finally {
      setAGerarRelatorio(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#006c49]/10 text-[#006c49]">
              <ClipboardList className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#091426] sm:text-xl lg:text-2xl">Planos de Formação</h2>
              <p className="text-xs text-[#64748b] sm:text-sm">
                Cria, submete para aprovação e exporta planos em PDF.
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {lista.length > 0 && (
            <button
              onClick={baixarRelatorio}
              disabled={aGerarRelatorio}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#006c49]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#006c49] transition-colors hover:bg-[#006c49]/5 disabled:opacity-50"
              title="Gerar relatório PDF dos planos que estão a ser mostrados"
            >
              {aGerarRelatorio ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
              Relatório PDF
            </button>
          )}
          {podeCriar && (
            <button
              onClick={abrirNovo}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#006c49]/20 transition-colors hover:bg-[#005a3d]"
            >
              <Plus className="size-4" />
              Novo Plano
            </button>
          )}
        </div>
      </div>

      {/* Alerta de pendentes */}
      {contar.pendente > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Clock className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-900">
              {contar.pendente} plano{contar.pendente > 1 ? 's' : ''} à espera de decisão
            </p>
            <p className="text-xs text-amber-800/80">
              {podeDecidir
                ? 'Revê os planos pendentes e aprova ou rejeita com um motivo.'
                : 'Assim que um administrador ou o pedagógico decidir, o estado é atualizado aqui.'}
            </p>
          </div>
          {podeDecidir && (
            <button
              onClick={() => setFiltro('pendente')}
              className="ml-auto shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Ver pendentes
            </button>
          )}
        </div>
      )}

      {/* Estatísticas */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total', valor: contar.todos, icon: Layers, cor: 'text-slate-600 bg-slate-100' },
          { label: 'Pendentes', valor: contar.pendente, icon: Clock, cor: 'text-amber-600 bg-amber-100' },
          { label: 'Aprovados', valor: contar.aprovado, icon: CheckCircle2, cor: 'text-emerald-600 bg-emerald-100' },
          { label: 'Rejeitados', valor: contar.rejeitado, icon: XCircle, cor: 'text-rose-600 bg-rose-100' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{stat.label}</p>
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.cor}`}>
                  <Icon className="size-4" />
                </span>
              </div>
              <p className="mt-1 text-2xl font-bold text-[#091426]">{stat.valor}</p>
            </div>
          )
        })}
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {[
            ['todos', 'Todos'],
            ['pendente', 'Pendentes'],
            ['aprovado', 'Aprovados'],
            ['rejeitado', 'Rejeitados'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFiltro(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filtro === id ? 'bg-[#006c49] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
              <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${filtro === id ? 'bg-white/20' : 'bg-slate-200/80'}`}>
                {contar[id]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por nome, código, autor..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#006c49] focus:bg-white focus:ring-2 focus:ring-[#006c49]/15"
          />
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-20">
          <Loader2 className="size-6 animate-spin text-[#006c49]" />
        </div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FileText className="size-7" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-[#091426]">
            {programas.length === 0 ? 'Ainda não há planos de formação' : 'Nenhum plano encontrado'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {programas.length === 0
              ? 'Cria o primeiro plano, define os módulos e submete para aprovação.'
              : 'Tenta mudar o filtro ou o termo de pesquisa.'}
          </p>
          {podeCriar && programas.length === 0 && (
            <button
              onClick={abrirNovo}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#006c49] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#005a3d]"
            >
              <Plus className="size-4" />
              Criar plano
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((programa) => {
            const meta = ESTADO_META[programa.Estado] || ESTADO_META.pendente
            const Icone = meta.icon
            const modulos = getModulos(programa)
            const podeEditarEste = podeEditar(programa)
            return (
              <article
                key={programa.id}
                className={`group flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${meta.card}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.badge}`}>
                    <Icone className="size-3.5" />
                    {meta.label}
                  </span>
                  {programa.Codigo && (
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold tracking-wide text-slate-500">
                      {programa.Codigo}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-[#091426]">{programa.Nome}</h3>

                {programa.Categoria && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#006c49]">
                    <Target className="size-3.5" />
                    {programa.Categoria}
                  </p>
                )}

                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-500">
                  {resumir(programa.Objetivo_Geral) || 'Sem objetivo geral definido.'}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1">
                    <BookOpen className="size-3.5" />
                    {modulos.length} módulo{modulos.length !== 1 ? 's' : ''}
                  </span>
                  {programa.Unidade && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1">
                      <GraduationCap className="size-3.5" />
                      {resumir(programa.Unidade, 26)}
                    </span>
                  )}
                  {programa.Carga_Horaria && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1">
                      <Clock3 className="size-3.5" />
                      {programa.Carga_Horaria}
                    </span>
                  )}
                  {programa.Local && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1">
                      <MapPin className="size-3.5" />
                      {resumir(programa.Local, 22)}
                    </span>
                  )}
                </div>

                {programa.Estado === 'rejeitado' && programa.Motivo && (
                  <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-rose-700">
                      <AlertTriangle className="size-3.5" /> Motivo da rejeição
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-rose-800/90">{programa.Motivo}</p>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 truncate">
                    <UserRound className="size-3.5" />
                    {programa.Criado_Por || '—'}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <CalendarDays className="size-3.5" />
                    {formatarData(programa.createdAt)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <button
                    onClick={() => setViewing(programa)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    <Eye className="size-3.5" /> Ver
                  </button>
                  <button
                    onClick={() => baixarPDF(programa)}
                    disabled={aGerarPDF === programa.id}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                    title="Descarregar PDF"
                  >
                    {aGerarPDF === programa.id ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                  </button>
                  {podeEditarEste && (
                    <button
                      onClick={() => abrirEdicao(programa)}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                      title={programa.Estado === 'rejeitado' ? 'Corrigir e reenviar' : 'Editar'}
                    >
                      {programa.Estado === 'rejeitado' ? <RotateCcw className="size-3.5" /> : <Pencil className="size-3.5" />}
                    </button>
                  )}
                  {podeDecidir && programa.Estado === 'pendente' && (
                    <button
                      onClick={() => decidir(programa, 'aprovado')}
                      disabled={aprovandoId === programa.id}
                      className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-2 py-1.5 text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                      title="Aprovar"
                    >
                      {aprovandoId === programa.id ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                    </button>
                  )}
                  {podeDecidir && programa.Estado === 'pendente' && (
                    <button
                      onClick={() => { setRejeitando(programa); setMotivo('') }}
                      className="inline-flex items-center justify-center rounded-lg bg-rose-600 px-2 py-1.5 text-white transition-colors hover:bg-rose-700"
                      title="Rejeitar"
                    >
                      <XCircle className="size-3.5" />
                    </button>
                  )}
                  {podeEditarEste && (
                    <button
                      onClick={() => setAEliminar(programa)}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2 py-1.5 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      title="Eliminar"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Modal: criar/editar */}
      {formOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
              <div>
                <h3 className="text-base font-bold text-[#091426]">
                  {editing ? 'Editar plano de formação' : 'Novo plano de formação'}
                </h3>
                <p className="text-xs text-slate-500">
                  {editing
                    ? 'Ao guardar, o plano volta a ficar pendente para nova aprovação.'
                    : 'Preenche os dados e submete para aprovação.'}
                </p>
              </div>
              <button
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={guardar} className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Nome do programa *</label>
                  <input
                    value={form.Nome}
                    onChange={(e) => atualizarCampo('Nome', e.target.value)}
                    required
                    placeholder="Ex: Capacitação Técnica em Qualidade Gráfica, Atendimento B2B e Normas Operacionais"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Código</label>
                  <input
                    value={form.Codigo}
                    onChange={(e) => atualizarCampo('Codigo', e.target.value)}
                    placeholder="Ex: PF-INF-04"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Fase</label>
                  <input
                    value={form.Fase}
                    onChange={(e) => atualizarCampo('Fase', e.target.value)}
                    placeholder="Ex: Fase I (Dezembro 2026)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Unidade</label>
                  <input
                    value={form.Unidade}
                    onChange={(e) => atualizarCampo('Unidade', e.target.value)}
                    placeholder="Ex: UN-01 — Oficina de Artes Gráficas"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Emissão</label>
                  <input
                    value={form.Emissao}
                    onChange={(e) => atualizarCampo('Emissao', e.target.value)}
                    placeholder="Ex: 04/12/2026"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Objetivo geral *</label>
                  <textarea
                    value={form.Objetivo_Geral}
                    onChange={(e) => atualizarCampo('Objetivo_Geral', e.target.value)}
                    required
                    rows={3}
                    placeholder="Descreve o objetivo geral da formação..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Categoria / Tipo</label>
                  <input
                    value={form.Categoria}
                    onChange={(e) => atualizarCampo('Categoria', e.target.value)}
                    placeholder="Ex: Formação Técnica e Operacional Interna | Presencial Prática no Posto de Trabalho"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Carga horária</label>
                  <input
                    value={form.Carga_Horaria}
                    onChange={(e) => atualizarCampo('Carga_Horaria', e.target.value)}
                    placeholder="Ex: 10 Horas (5 sessões de 2h00)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">N.º de vagas</label>
                  <input
                    value={form.Vagas}
                    onChange={(e) => atualizarCampo('Vagas', e.target.value)}
                    placeholder="Ex: 5 Participantes (Equipa UN-01 + Acompanhamento UN-02)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Período</label>
                  <input
                    value={form.Periodo}
                    onChange={(e) => atualizarCampo('Periodo', e.target.value)}
                    placeholder="Ex: 07 a 11 de Dezembro de 2026"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Horário</label>
                  <input
                    value={form.Horario}
                    onChange={(e) => atualizarCampo('Horario', e.target.value)}
                    placeholder="Ex: Período da Tarde (14h30 – 16h30)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Local</label>
                  <input
                    value={form.Local}
                    onChange={(e) => atualizarCampo('Local', e.target.value)}
                    placeholder="Ex: UN-01 — Oficina de Artes Gráficas (Cacuaco, Luanda)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Nota mínima</label>
                  <input
                    value={form.Nota_Minima}
                    onChange={(e) => atualizarCampo('Nota_Minima', e.target.value)}
                    placeholder="Ex: 14,0 Valores (escala 0–20) + 85% Assiduidade"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Equipa formadora</label>
                  <input
                    value={form.Equipa}
                    onChange={(e) => atualizarCampo('Equipa', e.target.value)}
                    placeholder="Ex: Formador: Gabriel Mbangui (Acompanhamento: José Lufuankenda)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/15"
                  />
                </div>
              </div>

              {/* Módulos */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-sm font-bold text-[#091426]">
                      <Layers className="size-4 text-[#006c49]" /> Módulos
                    </h4>
                    <p className="text-[11px] text-slate-500">Adiciona os módulos, datas, duração, objetivos e competências.</p>
                  </div>
                  <button
                    type="button"
                    onClick={adicionarModulo}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-gray-100 bg-white px-3 py-1.5 text-xs font-semibold text-[#006c49] ring-1 ring-[#006c49]/20 transition-colors hover:bg-[#006c49]/5"
                  >
                    <Plus className="size-3.5" /> Adicionar
                  </button>
                </div>

                {form.Modulos.length === 0 ? (
                  <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white py-6 text-center text-xs text-slate-400">
                    Ainda não adicionaste módulos.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {form.Modulos.map((modulo, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#006c49]/10 px-2 py-0.5 text-[10px] font-bold text-[#006c49]">
                            MÓDULO {index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removerModulo(index)}
                            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            title="Remover módulo"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="sm:col-span-2">
                            <input
                              value={modulo.Nome || ''}
                              onChange={(e) => atualizarModulo(index, 'Nome', e.target.value)}
                              placeholder="Nome do módulo"
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#006c49] focus:ring-1 focus:ring-[#006c49]/20"
                            />
                          </div>
                          <input
                            value={modulo.Duracao || ''}
                            onChange={(e) => atualizarModulo(index, 'Duracao', e.target.value)}
                            placeholder="Duração (ex: 4 Horas)"
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#006c49] focus:ring-1 focus:ring-[#006c49]/20"
                          />
                          <div className="sm:col-span-3">
                            <input
                              value={modulo.Datas || ''}
                              onChange={(e) => atualizarModulo(index, 'Datas', e.target.value)}
                              placeholder="Datas (ex: 07 e 08 Dez | 14h30–16h30)"
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#006c49] focus:ring-1 focus:ring-[#006c49]/20"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <textarea
                              value={modulo.Objetivo_Especifico || ''}
                              onChange={(e) => atualizarModulo(index, 'Objetivo_Especifico', e.target.value)}
                              placeholder="Objetivo específico do módulo"
                              rows={2}
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#006c49] focus:ring-1 focus:ring-[#006c49]/20"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <textarea
                              value={modulo.Competencias || ''}
                              onChange={(e) => atualizarModulo(index, 'Competencias', e.target.value)}
                              placeholder="O que o formando poderá fazer no fim (competências finais)"
                              rows={2}
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#006c49] focus:ring-1 focus:ring-[#006c49]/20"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#005a3d] disabled:opacity-50"
                >
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                  {editing ? 'Guardar e reenviar' : 'Submeter para aprovação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: ver */}
      {viewing && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
              <div className="min-w-0">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${(ESTADO_META[viewing.Estado] || ESTADO_META.pendente).badge}`}>
                  {(() => {
                    const Icone = (ESTADO_META[viewing.Estado] || ESTADO_META.pendente).icon
                    return <Icone className="size-3.5" />
                  })()}
                  {(ESTADO_META[viewing.Estado] || ESTADO_META.pendente).label}
                </span>
                <h3 className="mt-2 text-base font-bold leading-snug text-[#091426]">{viewing.Nome}</h3>
                <p className="text-xs text-slate-500">{viewing.Criado_Por || '—'} · {formatarData(viewing.createdAt)}</p>
              </div>
              <button
                onClick={() => setViewing(null)}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                {[
                  ['Código', viewing.Codigo],
                  ['Fase', viewing.Fase],
                  ['Unidade', viewing.Unidade],
                  ['Emissão', viewing.Emissao],
                  ['Categoria / Tipo', viewing.Categoria],
                  ['Carga horária', viewing.Carga_Horaria],
                  ['Vagas', viewing.Vagas],
                  ['Período', viewing.Periodo],
                  ['Horário', viewing.Horario],
                  ['Local', viewing.Local],
                  ['Nota mínima', viewing.Nota_Minima],
                ].filter(([, v]) => v).map(([label, valor]) => (
                  <div key={label} className="rounded-lg bg-slate-50 px-2.5 py-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                    <p className="mt-0.5 font-medium text-slate-700">{valor}</p>
                  </div>
                ))}
              </div>

              {viewing.Equipa && (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Equipa formadora</p>
                  <p className="mt-1 text-sm text-slate-700">{viewing.Equipa}</p>
                </div>
              )}

              {viewing.Objetivo_Geral && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-[#006c49]">Objetivo geral</h4>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">{viewing.Objetivo_Geral}</p>
                </div>
              )}

              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#006c49]">
                  <Layers className="size-3.5" /> Módulos ({getModulos(viewing).length})
                </h4>
                {getModulos(viewing).length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">Sem módulos definidos.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {getModulos(viewing).map((m, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#091426]">{i + 1}. {m.Nome || 'Módulo'}</p>
                          {m.Duracao && <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">{m.Duracao}</span>}
                        </div>
                        {m.Datas && <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500"><CalendarDays className="size-3.5" /> {m.Datas}</p>}
                        {m.Objetivo_Especifico && <p className="mt-1 text-xs text-slate-500"><span className="font-semibold text-slate-600">Objetivo:</span> {m.Objetivo_Especifico}</p>}
                        {m.Competencias && <p className="mt-1 text-xs text-slate-500"><span className="font-semibold text-slate-600">Competências:</span> {m.Competencias}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {viewing.Estado !== 'pendente' && (
                <div className={`rounded-xl border p-3 ${viewing.Estado === 'aprovado' ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
                  <p className={`text-xs font-bold ${viewing.Estado === 'aprovado' ? 'text-emerald-800' : 'text-rose-800'}`}>
                    {viewing.Estado === 'aprovado' ? 'Plano aprovado' : 'Plano rejeitado'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Por {viewing.Decidido_Por || '—'} em {formatarData(viewing.Decidido_Em)}
                  </p>
                  {viewing.Motivo && <p className="mt-1 text-xs text-slate-700"><span className="font-semibold">Motivo:</span> {viewing.Motivo}</p>}
                </div>
              )}
            </div>

            <div className="sticky bottom-0 flex flex-wrap items-center gap-2 border-t border-slate-100 bg-white/95 px-5 py-3 backdrop-blur">
              <button
                onClick={() => baixarPDF(viewing)}
                disabled={aGerarPDF === viewing.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                {aGerarPDF === viewing.id ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                PDF
              </button>
              {podeEditar(viewing) && (
                <button
                  onClick={() => { setViewing(null); abrirEdicao(viewing) }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  {viewing.Estado === 'rejeitado' ? <RotateCcw className="size-4" /> : <Pencil className="size-4" />}
                  {viewing.Estado === 'rejeitado' ? 'Corrigir e reenviar' : 'Editar'}
                </button>
              )}
              {podeDecidir && viewing.Estado === 'pendente' && (
                <>
                  <button
                    onClick={() => decidir(viewing, 'aprovado')}
                    disabled={aprovandoId === viewing.id}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {aprovandoId === viewing.id ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                    Aprovar
                  </button>
                  <button
                    onClick={() => { setRejeitando(viewing); setMotivo('') }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                  >
                    <XCircle className="size-4" /> Rejeitar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: eliminar plano */}
      {aEliminar && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                  <AlertTriangle className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#091426]">Eliminar plano</h3>
                  <p className="text-xs text-slate-500">{aEliminar.Nome}</p>
                </div>
              </div>
              <button
                onClick={() => !aEliminarLoading && setAEliminar(null)}
                className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100"
                aria-label="Fechar"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Esta ação não pode ser desfeita. O plano e os módulos associados serão eliminados.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setAEliminar(null)}
                disabled={aEliminarLoading}
                className="rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={eliminar}
                disabled={aEliminarLoading}
                className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {aEliminarLoading ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: rejeitar */}
      {rejeitando && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white shadow-card p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <AlertTriangle className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#091426]">Rejeitar plano</h3>
                  <p className="text-xs text-slate-500">{rejeitando.Nome}</p>
                </div>
              </div>
              <button onClick={() => setRejeitando(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                <X className="size-5" />
              </button>
            </div>
            <label className="mt-4 block text-xs font-semibold text-slate-700">Motivo da rejeição *</label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              rows={4}
              autoFocus
              placeholder="Explica o que o formador deve corrigir antes de reenviar..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRejeitando(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => decidir(rejeitando, 'rejeitado', motivo)}
                disabled={aprovandoId === rejeitando.id || !motivo.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {aprovandoId === rejeitando.id ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
                Confirmar rejeição
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
