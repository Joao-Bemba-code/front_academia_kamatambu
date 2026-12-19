'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Menu,
  X,
  ArrowRight,
  Presentation,
  Wrench,
  GraduationCap,
  BadgeCheck,
  Award,
  Briefcase,
  Phone,
  MapPin,
  Mail,
  LogIn,
  Clock,
  BookOpen,
  ChevronRight,
} from 'lucide-react'

const NAV_LINKS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Modalidades', href: '#modalidades' },
  { label: 'Vantagens', href: '#vantagens' },
  { label: 'Contactos', href: '#contactos' },
]

const MODALIDADES = [
  {
    numero: '01',
    titulo: 'Workshops práticos',
    descricao:
      'Sessões curtas e objectivas sobre IA aplicada aos estudos, Excel, elaboração de CV e preparação para entrevistas.',
    icon: Presentation,
  },
  {
    numero: '02',
    titulo: 'Treinamentos técnicos',
    descricao:
      'Capacitação prática em ferramentas e competências profissionais para aplicar no dia a dia de trabalho.',
    icon: Wrench,
  },
  {
    numero: '03',
    titulo: 'Cursos de longa duração',
    descricao:
      'Formação estruturada, com acompanhamento pedagógico e certificação, para uma qualificação mais completa.',
    icon: GraduationCap,
  },
  {
    numero: '04',
    titulo: 'Condições para estudantes',
    descricao:
      'Benefícios para estudantes AEUPA-IB, com inscrição facilitada, certificação e opções de pagamento flexíveis.',
    icon: BadgeCheck,
  },
]

const VANTAGENS = [
  {
    icon: BadgeCheck,
    titulo: 'Inscrição facilitada',
    descricao: 'Pré-inscrição online simples e acompanhamento pela nossa equipa.',
  },
  {
    icon: Award,
    titulo: 'Certificação',
    descricao: 'Certificado de conclusão para valorizar o seu percurso profissional.',
  },
  {
    icon: Briefcase,
    titulo: 'Formação prática',
    descricao: 'Conteúdos orientados para competências úteis no mercado de trabalho.',
  },
  {
    icon: Clock,
    titulo: 'Horários flexíveis',
    descricao: 'Opções pensadas para quem estuda e para quem já trabalha.',
  },
]

function Header() {
  const [aberto, setAberto] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8ecea] bg-white/96 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center" aria-label="Página inicial da Academia Kamatambu">
          <Image
            src="/logo-aeupa.svg"
            alt="Academia Kamatambu"
            width={960}
            height={235}
            className="h-11 w-auto max-w-[220px] sm:h-12 sm:max-w-[260px]"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[15px] font-medium text-[#52616d] transition-colors hover:text-[#006c49]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-[#22343f] transition-colors hover:bg-[#f4f8f6] hover:text-[#006c49]"
          >
            <LogIn className="size-4" />
            Entrar
          </Link>
          <Link
            href="/preinscricao"
            className="inline-flex items-center gap-2 rounded-full bg-[#006c49] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(0,108,73,0.7)] transition-all hover:bg-[#00563a]"
          >
            Fazer pré-inscrição
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl p-2.5 text-[#22343f] hover:bg-[#f4f8f6] lg:hidden"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls="menu-mobile"
        >
          {aberto ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {aberto && (
        <div id="menu-mobile" className="border-t border-[#e8ecea] bg-white lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setAberto(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-[#52616d] hover:bg-[#f6faf8] hover:text-[#006c49]"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 grid gap-2 border-t border-[#edf1f0] pt-4">
              <Link
                href="/auth/login"
                onClick={() => setAberto(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#cfe3da] px-5 py-3 text-sm font-semibold text-[#006c49]"
              >
                <LogIn className="size-4" />
                Entrar
              </Link>
              <Link
                href="/preinscricao"
                onClick={() => setAberto(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-5 py-3 text-sm font-semibold text-white"
              >
                Fazer pré-inscrição
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function Hero() {
  return (
    <section id="inicio" className="bg-[#f7faf9]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-18 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        <div className="reveal mx-auto w-full max-w-[460px] lg:mx-0">
          <div className="overflow-hidden rounded-[28px] border border-[#dfe8e5] bg-white p-3 shadow-[0_24px_60px_-24px_rgba(22,42,54,0.22)]">
            <Link
              href="/inquerito"
              aria-label="Responder ao inquérito de diagnóstico"
              className="block overflow-hidden rounded-[20px] bg-[#f6faf8]"
            >
              <Image
                src="/flyer-inquerito.webp"
                alt="Inquérito de diagnóstico de necessidades formativas da Academia Kamatambu"
                width={752}
                height={1334}
                className="h-auto w-full"
                priority
              />
            </Link>
          </div>
          <p className="mt-4 text-center text-sm text-[#6a7a84]">
            Responda ao inquérito em 2 minutos.{' '}
            <Link href="/inquerito" className="font-medium text-[#006c49] hover:underline">
              Abrir inquérito
            </Link>
          </p>
        </div>

        <div className="max-w-xl lg:justify-self-end">
          <p className="reveal text-sm font-semibold tracking-wide text-[#006c49]" style={{ transitionDelay: "40ms" }}>
            Academia Kamatambu
          </p>

          <h1 className="reveal mt-4 font-display text-[2.5rem] font-extrabold leading-[1.1] tracking-tight text-[#172a35] sm:text-5xl lg:text-[3.5rem]" style={{ transitionDelay: "80ms" }}>
            Formação prática para impulsionar o seu futuro.
          </h1>

          <p className="reveal mt-6 max-w-lg text-[17px] leading-8 text-[#5c6c76]" style={{ transitionDelay: "120ms" }}>
            A Academia Kamatambu prepara estudantes e profissionais com cursos, workshops e
            treinamentos orientados para as necessidades reais do mercado.
          </p>

          <div className="reveal mt-9 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ transitionDelay: "160ms" }}>
            <Link
              href="/preinscricao"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-7 py-4 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,108,73,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#00563a]"
            >
              Fazer pré-inscrição
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#modalidades"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d5dfe3] bg-white px-7 py-4 text-sm font-semibold text-[#22343f] transition-all duration-200 hover:border-[#a9ccbe] hover:text-[#006c49]"
            >
              Ver modalidades
            </a>
          </div>

          <div className="reveal mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#5e6e78]" style={{ transitionDelay: "200ms" }}>
            <div className="flex items-center gap-2">
              <BadgeCheck className="size-4 text-[#006c49]" />
              <span>Certificação</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 text-[#006c49]" />
              <span>Formação prática</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="size-4 text-[#006c49]" />
              <span>Licença n.º 1543.0/LDA./2026</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Modalidades() {
  return (
    <section id="modalidades" className="bg-white px-4 py-18 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="reveal max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-[#006c49]">Modalidades de formação</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#172a35] sm:text-4xl">
            Escolha o caminho certo para a sua evolução.
          </h2>
          <p className="mt-4 text-base leading-8 text-[#5c6c76]">
            Oferecemos formatos de aprendizagem para diferentes objectivos, do primeiro contacto à
            qualificação profissional completa.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {MODALIDADES.map((item, index) => {
            const Icon = item.icon
            return (
              <article
                key={item.numero}
                className="reveal group rounded-[24px] border border-[#e5ebea] bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cde1d8] hover:shadow-[0_20px_45px_-28px_rgba(23,42,53,0.28)]"
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex size-13 h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#edf6f2] text-[#006c49]">
                    <Icon className="size-6" />
                  </div>
                  <span className="font-display text-sm font-bold tracking-[0.14em] text-[#9aaca6]">
                    {item.numero}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-[1.35rem] font-bold text-[#1d3240]">
                  {item.titulo}
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-7 text-[#5f6f79]">
                  {item.descricao}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Vantagens() {
  return (
    <section id="vantagens" className="bg-[#f7faf9] px-4 py-18 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="reveal max-w-xl">
            <p className="text-sm font-semibold tracking-wide text-[#006c49]">Porquê a Academia Kamatambu</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#172a35] sm:text-4xl">
              Uma formação próxima, séria e orientada para resultados.
            </h2>
            <p className="mt-4 text-base leading-8 text-[#5c6c76]">
              Criamos um ambiente de aprendizagem que combina prática, acompanhamento e condições
              acessíveis para quem quer dar o próximo passo.
            </p>

            <div className="reveal mt-8 rounded-2xl border border-[#dce8e4] bg-white p-5" style={{ transitionDelay: '80ms' }}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef7f3] text-[#006c49]">
                  <MapPin className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1d3240]">Localização</p>
                  <p className="mt-1 text-sm leading-6 text-[#5f6f79]">Luanda, Cacuaco, junto ao SIAC.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {VANTAGENS.map((item, index) => {
              const Icon = item.icon
              return (
                <div key={item.titulo} className="reveal rounded-2xl border border-[#e3ebea] bg-white p-6" style={{ transitionDelay: `${index * 70}ms` }}>
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#006c49] text-white shadow-sm">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-[#1d3240]">{item.titulo}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#5f6f79]">{item.descricao}</p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="reveal mt-14 rounded-[28px] bg-[#006c49] px-6 py-8 text-white sm:px-8 sm:py-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#cfe7dc]">Pronto para começar?</p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Dê o próximo passo na sua formação.
            </h3>
            <p className="mt-3 text-sm leading-7 text-[#e4f1eb] sm:text-base">
              Faça a sua pré-inscrição online e a nossa equipa entra em contacto consigo.
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link
              href="/preinscricao"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#006c49] transition-colors hover:bg-[#f3f8f6]"
            >
              Fazer pré-inscrição
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="https://wa.me/244929676626"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Phone className="size-4" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const ano = new Date().getFullYear()

  return (
    <footer id="contactos" className="border-t border-[#e6ecea] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="reveal grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.7fr_0.7fr]">
          <div>
            <Image
              src="/logo-aeupa.svg"
              alt="Academia Kamatambu"
              width={960}
              height={235}
              className="h-11 w-auto max-w-[240px]"
            />
            <p className="mt-5 max-w-md text-sm leading-7 text-[#5f6f79]">
              Centro de Formação Profissional dedicado a capacitar estudantes e profissionais com
              formação prática, acessível e orientada para resultados.
            </p>
            <p className="mt-5 inline-flex rounded-full bg-[#f3f8f6] px-3 py-1.5 text-xs font-medium text-[#006c49]">
              Licença n.º 1543.0/LDA./2026
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#1d3240]">Contactos</h4>
            <ul className="mt-5 space-y-4 text-sm text-[#5f6f79]">
              <li>
                <a
                  href="https://wa.me/244929676626"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 transition-colors hover:text-[#006c49]"
                >
                  <Phone className="size-4 text-[#006c49]" />
                  +244 929 676 626
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#006c49]" />
                <span>geral@academiakamatambu.com</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#006c49]" />
                <span>Luanda, Cacuaco, junto ao SIAC</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#1d3240]">Navegação</h4>
            <ul className="mt-5 space-y-3 text-sm text-[#5f6f79]">
              <li><a href="#inicio" className="transition-colors hover:text-[#006c49]">Início</a></li>
              <li><a href="#modalidades" className="transition-colors hover:text-[#006c49]">Modalidades</a></li>
              <li><a href="#vantagens" className="transition-colors hover:text-[#006c49]">Vantagens</a></li>
              <li><Link href="/inquerito" className="transition-colors hover:text-[#006c49]">Inquérito</Link></li>
              <li><Link href="/preinscricao" className="transition-colors hover:text-[#006c49]">Pré-inscrição</Link></li>
              <li><Link href="/auth/login" className="transition-colors hover:text-[#006c49]">Entrar</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#e6ecea] pt-6 text-sm text-[#6a7a84] sm:flex-row sm:items-center sm:justify-between">
          <p>© {ano} Academia Kamatambu. Todos os direitos reservados.</p>
          <p>Formação profissional em Luanda, Angola.</p>
        </div>
      </div>
    </footer>
  )
}

export default function HomePage() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.reveal'))
    if (elements.length === 0) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-white text-[#172a35]">
      <Header />
      <main>
        <Hero />
        <Modalidades />
        <Vantagens />
      </main>
      <Footer />
    </div>
  )
}
