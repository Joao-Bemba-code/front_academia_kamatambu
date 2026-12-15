'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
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

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-70px' }}
      variants={reveal}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  )
}

function Header() {
  const [aberto, setAberto] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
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
              className="nav-link text-sm font-medium text-slate-700 transition-colors hover:text-[#4A0E6B]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-full border border-[#4A0E6B]/25 px-4 py-2.5 font-display text-sm font-bold text-[#4A0E6B] transition-all hover:-translate-y-0.5 hover:bg-[#4A0E6B] hover:text-white"
          >
            <LogIn className="size-4" />
            Entrar
          </Link>
          <Link
            href="/preinscricao"
            className="inline-flex items-center gap-2 rounded-full bg-[#8CE000] px-5 py-2.5 font-display text-sm font-bold text-[#0F172A] shadow-[0_10px_24px_-10px_rgba(140,224,0,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#7BC700]"
          >
            Inscreva-se agora
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="rounded-xl p-2 text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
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
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/preinscricao"
              onClick={() => setAberto(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#8CE000] px-5 py-3 font-display text-sm font-bold text-[#0F172A]"
            >
              Inscreva-se agora
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/auth/login"
              onClick={() => setAberto(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#4A0E6B]/30 px-5 py-3 font-display text-sm font-bold text-[#4A0E6B]"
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
    <div className="relative mx-auto w-full max-w-[390px]">
      <div
        aria-hidden="true"
        className="animate-glow absolute inset-6 -z-10 rounded-[36px] bg-[#8CE000]/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-glow absolute -bottom-8 -right-8 -z-10 size-40 rounded-full bg-[#E6007E]/40 blur-3xl"
      />
      <div className="animate-float-card relative rounded-[28px] bg-white/10 p-2 ring-1 ring-white/25 backdrop-blur">
        <div className="rounded-[22px] bg-white p-1.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
          <Link
            href="/inquerito"
            aria-label="Responder ao Inquérito"
            className="group relative block overflow-hidden rounded-[18px]"
          >
            <Image
              src="/flyer-inquerito.webp"
              alt="Estudante AEUPA-IB, queremos ouvir-te! Responde ao inquérito em 2 minutos."
              width={752}
              height={1334}
              className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
              priority
            />
          </Link>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section
      id="inicio"
      className="relative isolate overflow-hidden bg-[#4A0E6B] bg-[radial-gradient(120%_120%_at_0%_0%,#4A0E6B_0%,#2B0640_48%,#16031F_100%)] text-white"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid-light absolute inset-0" />
        <div className="animate-blob absolute -left-28 -top-28 size-[420px] rounded-full bg-[#E6007E]/30 blur-3xl" />
        <div className="animate-blob-slow absolute -right-24 top-[-10%] size-[460px] rounded-full bg-[#8CE000]/25 blur-3xl" />
        <div className="animate-blob-delay absolute bottom-[-30%] left-1/3 size-[380px] rounded-full bg-[#a44ce0]/35 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#16031F]/70" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:py-20">
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.09 } } }}
        >
          <motion.span
            variants={reveal}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur sm:text-[11px]"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8CE000] opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-[#8CE000]" />
            </span>
            Campanha nos campi • Icolo e Bengo
          </motion.span>

          <motion.h1
            variants={reveal}
            className="mt-6 font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl xl:text-[56px]"
          >
            Estudante AEUPA-IB,
            <br />
            queremos <span className="text-[#8CE000]">ouvir-te!</span>
          </motion.h1>

          <motion.p
            variants={reveal}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
          >
            <strong className="font-semibold text-white">
              Diagnóstico de Necessidades Formativas:
            </strong>{' '}
            Responde em 2 minutos e ajuda a escolher as oficinas, treinamentos e cursos que
            queres ver abrir no teu campus em Icolo e Bengo.
          </motion.p>

          <motion.div variants={reveal} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/preinscricao"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#8CE000] px-7 py-4 font-display text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-[0_18px_40px_-14px_rgba(140,224,0,0.85)] transition-all hover:-translate-y-0.5 hover:bg-[#9CF000]"
            >
              Inscreva-se agora
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#vantagens"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-4 font-display text-sm font-bold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/10"
            >
              Ver Vantagens AEUPA-IB
            </a>
          </motion.div>

          <motion.ul
            variants={reveal}
            className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-white/80 sm:text-sm"
          >
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-[#8CE000]" />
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
          </motion.ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <Poster />
        </motion.div>
      </div>
    </section>
  )
}

function Modalidades() {
  return (
    <section
      id="sobre"
      className="relative overflow-hidden bg-white px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(74,14,107,0.08),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-6xl">
        <Reveal className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#4A0E6B]/8 px-4 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0E6B]">
            Modalidades
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Formação Prática para o Ensino Superior
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500 sm:text-base">
            Escolhe a modalidade ideal para complementar a tua licenciatura no Icolo e Bengo
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {MODALIDADES.map((item, index) => {
            const Icon = item.icon
            return (
              <Reveal key={item.numero} delay={index * 0.07}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_14px_40px_-24px_rgba(15,23,42,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(74,14,107,0.45)] sm:p-6">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 opacity-70 transition-opacity group-hover:opacity-100"
                    style={{ backgroundColor: item.cor }}
                  />
                  <div className="flex gap-4">
                    <div
                      className="flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-inner transition-transform duration-300 group-hover:scale-110"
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
                      <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        {item.descricao}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Vantagens() {
  return (
    <section
      id="vantagens"
      className="relative isolate overflow-hidden bg-[#4A0E6B] bg-[radial-gradient(100%_140%_at_100%_0%,#5e1585_0%,#4A0E6B_45%,#2B0640_100%)] px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid-light absolute inset-0 opacity-70" />
        <div className="animate-blob absolute -right-20 -top-24 size-72 rounded-full bg-[#8CE000]/20 blur-3xl" />
        <div className="animate-blob-slow absolute -bottom-24 -left-16 size-72 rounded-full bg-[#E6007E]/20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-y-6 lg:grid-cols-4">
          {VANTAGENS.map((item, index) => {
            const Icon = item.icon
            return (
              <Reveal key={item.titulo} delay={index * 0.06}>
                <div
                  className={`flex items-center gap-3 px-2 sm:px-4 ${
                    index > 0 ? 'lg:border-l lg:border-white/15' : ''
                  }`}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Icon className="size-5 text-[#8CE000]" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold uppercase leading-tight text-white sm:text-base">
                      {item.titulo}
                    </p>
                    <p className="font-display text-[11px] font-bold uppercase tracking-wide text-[#8CE000] sm:text-xs">
                      {item.valor}
                    </p>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal className="mt-10 flex justify-center" delay={0.1}>
          <Link
            href="/preinscricao"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#8CE000] px-7 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-[0_18px_40px_-14px_rgba(140,224,0,0.85)] transition-all hover:-translate-y-0.5 hover:bg-[#9CF000]"
          >
            Inscreva-se agora
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

function Footer() {
  const ano = new Date().getFullYear()

  return (
    <footer id="contactos" className="bg-[#0F172A] px-4 py-9 text-slate-300 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
        <div className="flex flex-col gap-2 text-xs sm:text-sm">
          <a
            href="https://wa.me/244929676626"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 transition-colors hover:text-[#8CE000] sm:justify-start"
          >
            <MessageCircle className="size-4 text-[#8CE000]" />
            WhatsApp: +244 929 676 626
          </a>
          <span className="inline-flex items-center justify-center gap-2 sm:justify-start">
            <MapPin className="size-4 text-[#8CE000]" />
            Luanda, Cacuaco, junto ao SIAC
          </span>
          <span className="inline-flex items-center justify-center gap-2 sm:justify-start">
            <Mail className="size-4 text-[#8CE000]" />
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
