'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Menu,
  X,
  ArrowRight,
  CheckCircle2,
  Presentation,
  Wrench,
  GraduationCap,
  BadgeCheck,
  Award,
  Briefcase,
  MessageCircle,
  MapPin,
  Mail,
  LogIn,
} from 'lucide-react'

const PURPLE = '#4A0E6B'
const LIME = '#8CE000'
const PINK = '#E6007E'

const NAV_LINKS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Vantagens', href: '#vantagens' },
  { label: 'Contactos', href: '#contactos' },
]

const MODALIDADES = [
  {
    numero: '01',
    titulo: 'Workshops Práticos',
    descricao:
      'Sessões intensivas e focadas de curta duração: IA nos Estudos, Excel, Elaboração de CV e Preparação para Entrevistas.',
    icon: Presentation,
    cor: PURPLE,
    badge: null,
  },
  {
    numero: '02',
    titulo: 'Treinamentos Técnicos',
    descricao:
      'Capacitação prática em ferramentas profissionais, gestão, redes, automação e produtividade.',
    icon: Wrench,
    cor: PINK,
    badge: null,
  },
  {
    numero: '03',
    titulo: 'Cursos de Longa Duração',
    descricao:
      'Qualificação profissional profunda. Descontos exclusivos de 20% em Administração e 15% em Área Técnica.',
    icon: GraduationCap,
    cor: LIME,
    badge: '20% e 15% OFF',
  },
  {
    numero: '04',
    titulo: 'Vantagens AEUPA-IB',
    descricao:
      'Taxa de inscrição isenta, certificação gratuita e facilidades de pagamento para universitários.',
    icon: BadgeCheck,
    cor: PURPLE,
    badge: 'Exclusivo Estudantes',
  },
]

const VANTAGENS = [
  { icon: Award, titulo: 'Licença', valor: '1543.0/LDA./2026' },
  { icon: Briefcase, titulo: '20% OFF', valor: 'Administração' },
  { icon: Wrench, titulo: '15% OFF', valor: 'Área Técnica' },
  { icon: BadgeCheck, titulo: '100% Grátis', valor: 'Inscrição & Certificado' },
]

function Header() {
  const [aberto, setAberto] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="Academia Kamatambu">
          <Image
            src="/logo-aeupa.svg"
            alt="Academia Kamatambu"
            width={960}
            height={235}
            className="h-9 w-auto object-contain sm:h-11"
            priority
          />
          <span className="font-display text-sm font-extrabold tracking-tight text-[#4A0E6B] sm:text-base">
            × AEUPA-IB
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-[#4A0E6B]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-lg border border-[#4A0E6B]/30 px-4 py-2.5 font-display text-sm font-bold text-[#4A0E6B] transition-colors hover:bg-[#4A0E6B]/5"
          >
            <LogIn className="size-4" />
            Entrar
          </Link>
          <Link
            href="/preinscricao"
            className="inline-flex items-center gap-2 rounded-lg bg-[#8CE000] px-5 py-2.5 font-display text-sm font-bold text-[#0F172A] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#7BC700]"
          >
            Inscreva-se agora
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
        >
          {aberto ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {aberto && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="flex flex-col gap-1 px-4 py-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setAberto(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/preinscricao"
              onClick={() => setAberto(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#8CE000] px-5 py-3 font-display text-sm font-bold text-[#0F172A]"
            >
              Inscreva-se agora
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/auth/login"
              onClick={() => setAberto(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#4A0E6B]/30 px-5 py-3 font-display text-sm font-bold text-[#4A0E6B]"
            >
              <LogIn className="size-4" />
              Entrar
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

function Poster() {
  return (
    <div className="relative mx-auto w-full max-w-[400px] rounded-[26px] bg-white p-2 shadow-[0_30px_60px_-25px_rgba(74,14,107,0.55)]">
      <Link
        href="/inquerito"
        aria-label="Responder ao Inquérito"
        className="group relative block overflow-hidden rounded-[20px]"
      >
        <Image
          src="/flyer-inquerito.webp"
          alt="Estudante AEUPA-IB, queremos ouvir-te! Responde ao inquérito em 2 minutos."
          width={752}
          height={1334}
          className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.01]"
          priority
        />
      </Link>
    </div>
  )
}

function Hero() {
  return (
    <section id="inicio" className="bg-[#F4F5F7]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4A0E6B]/25 bg-white px-4 py-2 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A0E6B] sm:text-[11px]">
            <CheckCircle2 className="size-3.5" />
            Campanha nos campi • Icolo e Bengo
          </span>

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-[#4A0E6B] sm:text-[44px] xl:text-[48px]">
            Estudante AEUPA-IB,
            <br />
            queremos ouvir-te!
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            <strong className="font-semibold text-slate-900">
              Diagnóstico de Necessidades Formativas:
            </strong>{' '}
            Responde em 2 minutos e ajuda a escolher as oficinas, treinamentos e cursos que
            queres ver abrir no teu campus em Icolo e Bengo.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/preinscricao"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8CE000] px-6 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-lg shadow-[#8CE000]/30 transition-all hover:-translate-y-0.5 hover:bg-[#7BC700]"
            >
              Inscreva-se agora
              <span aria-hidden="true">&gt;&gt;&gt;</span>
            </Link>
            <a
              href="#vantagens"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 font-display text-sm font-bold text-[#0F172A] transition-all hover:-translate-y-0.5 hover:border-[#4A0E6B]/40"
            >
              Ver Vantagens AEUPA-IB
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm">
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-[#4A0E6B]" />
              Isenção de Inscrição
            </li>
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-[#8CE000]" />
              Certificação Gratuita
            </li>
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-[#E6007E]" />
              Até 20% OFF nos Cursos
            </li>
          </ul>
        </div>

        <Poster />
      </div>
    </section>
  )
}

function Modalidades() {
  return (
    <section id="sobre" className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center font-display text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
          Formação Prática para o Ensino Superior
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-500 sm:text-base">
          Escolhe a modalidade ideal para complementar a tua licenciatura no Icolo e Bengo
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {MODALIDADES.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.numero}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-6"
              >
                <div
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: item.cor }}
                >
                  <Icon
                    className="size-6"
                    style={{ color: item.cor === LIME ? '#0F172A' : '#ffffff' }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className="font-display text-base font-extrabold text-[#0F172A] sm:text-lg">
                      <span className="text-slate-400">{item.numero}</span> · {item.titulo}
                    </h3>
                    {item.badge && (
                      <span
                        className="rounded-full px-2.5 py-0.5 font-display text-[10px] font-bold"
                        style={
                          item.badge === 'Exclusivo Estudantes'
                            ? { backgroundColor: '#F1F5F9', color: '#475569' }
                            : { backgroundColor: LIME, color: '#0F172A' }
                        }
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.descricao}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Vantagens() {
  return (
    <section id="vantagens" className="bg-[#4A0E6B] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-6 lg:grid-cols-4">
        {VANTAGENS.map((item, index) => {
          const Icon = item.icon
          return (
            <div
              key={item.titulo}
              className={`flex items-center gap-3 px-2 sm:px-4 ${
                index > 0 ? 'lg:border-l lg:border-white/20' : ''
              }`}
            >
              <Icon className="size-7 shrink-0 text-[#8CE000]" />
              <div>
                <p className="font-display text-sm font-extrabold uppercase leading-tight text-white sm:text-base">
                  {item.titulo}
                </p>
                <p className="font-display text-[11px] font-bold uppercase tracking-wide text-[#8CE000] sm:text-xs">
                  {item.valor}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Footer() {
  const ano = new Date().getFullYear()

  return (
    <footer id="contactos" className="border-t border-slate-200 bg-[#F4F5F7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div className="flex flex-col gap-1.5 text-xs text-slate-600 sm:text-sm">
          <span className="inline-flex items-center justify-center gap-2 sm:justify-start">
            <MessageCircle className="size-3.5 text-[#4A0E6B]" />
            WhatsApp: +244 929 676 626
          </span>
          <span className="inline-flex items-center justify-center gap-2 sm:justify-start">
            <MapPin className="size-3.5 text-[#4A0E6B]" />
            Luanda, Cacuaco, junto ao SIAC
          </span>
          <span className="inline-flex items-center justify-center gap-2 sm:justify-start">
            <Mail className="size-3.5 text-[#4A0E6B]" />
            geral@academiakamatambu.com
          </span>
        </div>
        <p className="text-xs text-slate-500">
          © {ano} Academia Kamatambu. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  )
}

export default function HomePage() {
  return (
    <main>
      <Header />
      <Hero />
      <Modalidades />
      <Vantagens />
      <Footer />
    </main>
  )
}
