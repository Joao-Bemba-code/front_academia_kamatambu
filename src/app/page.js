'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Menu,
  X,
  Home,
  Info,
  Phone,
  Mail,
  MapPin,
  Clock,
  GraduationCap,
  Users,
  Award,
  BarChart3,
  ChevronRight,
  Send,
  Shield,
  ArrowRight,
  CheckCircle,
  BookOpen,
  UserCheck,
  TrendingUp,
  Star,
} from 'lucide-react'

function useScrollAnimation(threshold = 0.1) {
  const [ref, setRef] = useState(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!ref) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold }
    )
    observer.observe(ref)
    return () => observer.disconnect()
  }, [ref, threshold])

  return [setRef, isVisible]
}

function AnimatedSection({ children, className = '' }) {
  const [ref, isVisible] = useScrollAnimation(0.1)
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
    >
      {children}
    </div>
  )
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className={`fixed top-0 z-50 w-full transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200' : 'bg-white/90 backdrop-blur-sm'
    }`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center py-3 sm:py-4">
          <Image
            src="/LOGOTIPO 02.svg"
            alt="Academia Kamatambu"
            width={80}
            height={80}
            className={`h-14 sm:h-16 md:h-20 w-auto object-contain transition-all duration-300 ${scrolled ? '' : ''}`}
            priority
          />
        </div>

        <div className="hidden md:flex md:items-center md:gap-1 lg:gap-2">
          {[
            { label: 'Início', href: '/' },
            { label: 'Sobre', href: '#sobre' },
            { label: 'Contactos', href: '#contatos' },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
                              className="rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-[#006c49] hover:bg-[#006c49]/5"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/auth/login"
            className="ml-2 inline-flex items-center gap-2 rounded-full bg-[#006c49] px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d]"
          >
            Entrar
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-full p-2 text-gray-700 transition-colors hover:bg-gray-100 md:hidden"
        >
          {isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="overflow-hidden border-t border-white/10 bg-white md:hidden shadow-lg">
          <div className="flex flex-col space-y-1 px-4 py-4">
            {[
              { icon: Home, label: 'Início', href: '/' },
              { icon: Info, label: 'Sobre', href: '#sobre' },
              { icon: Phone, label: 'Contactos', href: '#contatos' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                <item.icon className="size-5 text-gray-400" />
                {item.label}
              </Link>
            ))}
            <Link
              href="/auth/login"
              onClick={() => setIsOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-4 py-3 text-sm font-medium text-white"
            >
              Entrar
              <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}

function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-[#f6faff]">
      <div className="mx-auto max-w-7xl px-4 pt-32 pb-16 sm:px-6 sm:pt-36 sm:pb-24 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-7 text-center lg:col-span-6 lg:text-left">
            <div className="flex items-center justify-center gap-2 lg:justify-start">
              <CheckCircle className="size-4 text-[#43c639]" />
              <p className="text-xs font-semibold uppercase tracking-widest text-[#006c49] sm:text-sm">
                Excelência em formação profissional
              </p>
            </div>

            <h1 className="text-4xl font-semibold leading-[1.12] text-[#222c44] sm:text-5xl xl:text-6xl">
              Transforme a gestão da sua{' '}
              <span className="text-[#006c49]">formação profissional</span>
            </h1>

            <p className="mx-auto max-w-xl text-base leading-relaxed text-gray-500 sm:text-lg lg:mx-0">
              A Academia Kamatambu oferece uma plataforma completa para gerir cursos,
              formadores, turmas e métricas de desempenho.
            </p>

            <ul className="hidden flex-col gap-3 sm:flex">
              {[
                { text: 'Gestão completa de cursos' },
                { text: 'Acompanhamento em tempo real' },
                { text: 'Certificação reconhecida' },
              ].map((item, index) => (
                <li key={index} className="flex items-center justify-center gap-3 text-sm text-gray-600 lg:justify-start">
                  <CheckCircle className="size-4 shrink-0 text-[#006c49]" />
                  {item.text}
                </li>
              ))}
            </ul>

            <div className="flex flex-col justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006c49] px-7 py-3.5 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d]"
              >
                Começar agora
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="#sobre"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#006c49]/20 bg-white px-7 py-3.5 text-sm font-medium text-[#006c49] transition-all hover:-translate-y-0.5 hover:border-[#006c49]/40"
              >
                Saiba mais
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 pt-2 lg:justify-start">
              {[
                { icon: Shield, text: 'Dados seguros' },
                { icon: BarChart3, text: 'Métricas em tempo real' },
                { icon: Users, text: 'Gestão de formadores' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-gray-500">
                  <Icon className="size-3.5 text-[#006c49]/70" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6">
            <div className="relative aspect-[4/3] w-full max-w-xl overflow-hidden rounded-3xl shadow-[0_40px_80px_-40px_rgba(34,44,68,0.35)]">
              <Image
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                alt="Estudantes em formação profissional"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  const features = [
    {
      icon: BarChart3,
      title: 'Métricas em tempo real',
      description: 'Acompanhe desempenho, engajamento e resultados com dashboards interativos e relatórios detalhados.',
    },
    {
      icon: Users,
      title: 'Gestão de formadores',
      description: 'Gerencie sua equipe, competências e performance de formadores com facilidade e eficiência.',
    },
    {
      icon: GraduationCap,
      title: 'Multi-cursos e turmas',
      description: 'Organize cursos, turmas e alunos de forma simples e eficiente em um só lugar.',
    },
    {
      icon: Shield,
      title: 'Segurança e conformidade',
      description: 'Seus dados protegidos com tecnologia de ponta e conformidade com a LGPD.',
    },
  ]

  return (
    <section id="sobre" className="w-full bg-white px-4 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <AnimatedSection className="mb-12 sm:mb-16 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
            Tudo que você precisa para{' '}
            <span className="text-[#006c49]">gestão de excelência</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-gray-500 leading-relaxed">
            Ferramentas poderosas para gestores, formadores e instituições que buscam resultados reais.
          </p>
        </AnimatedSection>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, index) => (
            <AnimatedSection key={index}>
              <div className="h-full rounded-2xl border border-gray-100 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#006c49]/10 sm:p-8">
                <div className="flex size-11 items-center justify-center rounded-lg bg-[#006c49]/10 mb-5">
                  <item.icon className="size-5 text-[#006c49]" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.description}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  )
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

function formatarNumero(valor) {
  return String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

async function buscarMetricas() {
  const res = await fetch(`${API_BASE_URL}/api/metricas`)
  const json = await res.json()
  if (!json.success) throw new Error('Não foi possível carregar as métricas.')
  return json.data
}

function StatsSection() {
  const [metricas, setMetricas] = useState(null)
  const [avaliacao, setAvaliacao] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [msgAvaliacao, setMsgAvaliacao] = useState('')

  useEffect(() => {
    let ativo = true
    buscarMetricas()
      .then((dados) => { if (ativo) setMetricas(dados) })
      .catch((erro) => console.error('Erro ao carregar métricas:', erro))
    return () => { ativo = false }
  }, [])

  const enviarAvaliacao = async () => {
    if (!avaliacao || enviando) return
    setEnviando(true)
    setMsgAvaliacao('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/avaliacoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nota: avaliacao }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Não foi possível enviar a avaliação.')
      }
      setMsgAvaliacao('Obrigado pela sua avaliação!')
      setAvaliacao(0)
      setMetricas(await buscarMetricas())
    } catch (erro) {
      setMsgAvaliacao(erro.message || 'Não foi possível enviar a avaliação.')
    } finally {
      setEnviando(false)
    }
  }

  const satisfacao = metricas?.satisfacao?.total > 0
    ? `${Number(metricas.satisfacao.media).toFixed(1)}/5`
    : '—'

  const stats = [
    { value: metricas ? formatarNumero(metricas.formandos) : '—', label: 'Formandos', icon: Users },
    { value: metricas ? formatarNumero(metricas.cursosAtivos) : '—', label: 'Cursos ativos', icon: BookOpen },
    { value: metricas ? `${Number(metricas.taxaConclusao).toFixed(1)}%` : '—', label: 'Taxa de conclusão', icon: TrendingUp },
    { value: metricas ? formatarNumero(metricas.formadoresAtivos) : '—', label: 'Formadores ativos', icon: UserCheck },
    { value: satisfacao, label: 'Satisfação', icon: Award },
  ]

  return (
    <section className="w-full bg-[#0f172a] px-4 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="text-center text-white">
                <div className="flex justify-center mb-4">
                  <div className="rounded-lg bg-white/10 p-3">
                    <Icon className="size-5" />
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm font-medium text-white/70">
                  {stat.label}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-white/10 pt-8 text-center">
          <p className="text-sm font-medium text-white/80">
            Avalie a sua experiência com a Academia Kamatambu
          </p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((nota) => (
              <button
                key={nota}
                type="button"
                onClick={() => setAvaliacao(nota)}
                aria-label={`Avaliar com ${nota} estrela${nota > 1 ? 's' : ''}`}
                className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Star
                  className={`size-7 sm:size-8 ${nota <= avaliacao ? 'text-amber-400' : 'text-white/30'}`}
                  fill={nota <= avaliacao ? 'currentColor' : 'none'}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={enviarAvaliacao}
            disabled={!avaliacao || enviando}
            className="mt-1 rounded-lg bg-[#006c49] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#005a3d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {enviando ? 'A enviar...' : 'Enviar avaliação'}
          </button>
          {msgAvaliacao && (
            <p
              role="status"
              className={`text-xs ${msgAvaliacao.startsWith('Obrigado') ? 'text-emerald-300' : 'text-red-300'}`}
            >
              {msgAvaliacao}
            </p>
          )}
          {metricas?.satisfacao?.total === 0 && (
            <p className="text-xs text-white/40">Ainda não há avaliações. Seja o primeiro a avaliar.</p>
          )}
        </div>
      </div>
    </section>
  )
}

function ContactSection() {
  const contactInfo = [
    {
      icon: MapPin,
      title: 'Endereço',
      details: ['Rua da Formação, 123', 'Bairro do Conhecimento, Cidade Educativa', 'CEP: 12345-678'],
    },
    {
      icon: Phone,
      title: 'Telefone',
      details: ['+244 923 456 789', '+244 934 567 890'],
    },
    {
      icon: Mail,
      title: 'E-mail',
      details: ['contato@academiakamatambu.com', 'suporte@academiakamatambu.com'],
    },
    {
      icon: Clock,
      title: 'Horário',
      details: ['Segunda a Sexta: 8h às 18h', 'Sábado: 8h às 12h'],
    },
  ]

  return (
    <section id="contatos" className="w-full bg-gray-50 px-4 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <AnimatedSection className="mb-12 sm:mb-16 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
            Entre em contato
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-gray-500">
            Estamos prontos para ajudar. Escolha o canal mais conveniente para você.
          </p>
        </AnimatedSection>

        <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
          <AnimatedSection className="space-y-5 rounded-xl bg-white p-6 sm:p-8 border border-gray-200">
            {contactInfo.map((item, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="rounded-lg bg-gray-100 p-2.5">
                  <item.icon className="size-5 text-gray-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{item.title}</h4>
                  <div className="mt-1 space-y-0.5">
                    {item.details.map((detail, i) => (
                      <p key={i} className="text-sm text-gray-500">{detail}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-4">
              <Link
                href="mailto:contato@academiakamatambu.com"
                className="inline-flex items-center gap-2 rounded-full bg-[#006c49] px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#006c49]/20 transition-all hover:-translate-y-0.5 hover:bg-[#005a3d]"
              >
                <Send className="size-4" />
                Enviar mensagem
              </Link>
            </div>
          </AnimatedSection>

          <AnimatedSection className="h-80 sm:h-96 w-full overflow-hidden rounded-xl border border-gray-200 lg:h-auto min-h-[320px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.019108905873!2d13.238948!3d-8.838945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f6b3c3b6b6b3%3A0x3f3e5b3f3e5b3f3e!2sLuanda%2C%20Angola!5e0!3m2!1spt-PT!2spt!4v1690000000000!5m2!1spt-PT!2spt"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Localização"
              className="min-h-[320px] w-full"
            />
          </AnimatedSection>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full bg-gray-950 text-gray-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="text-center sm:text-left">
            <div className="flex justify-center sm:justify-start">
              <Image
                src="/LOGOTIPO 02.svg"
                alt="Academia Kamatambu"
                width={70}
                height={70}
                className="h-16 sm:h-18 w-auto object-contain brightness-0 invert opacity-80"
              />
            </div>
            <p className="mt-3 text-sm text-gray-500 max-w-xs">
              Excelência em formação profissional desde 2024.
            </p>
          </div>

          {[
            { title: 'Links rápidos', links: ['Início', 'Sobre', 'Contactos', 'Entrar'] },
            { title: 'Serviços', links: ['Cursos', 'Formação', 'Certificação', 'Consultoria'] },
          ].map((section) => (
            <div key={section.title} className="text-center sm:text-left">
              <h4 className="font-semibold text-white text-sm uppercase tracking-wider">{section.title}</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {section.links.map((link) => (
                  <li key={link}>
                    <span className="text-gray-500 hover:text-white transition-colors cursor-pointer">
                      {link}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider">Redes sociais</h4>
            <div className="mt-4 flex justify-center sm:justify-start gap-3">
              {['Facebook', 'LinkedIn', 'Instagram'].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="flex size-10 items-center justify-center rounded-lg bg-gray-900 text-gray-500 hover:bg-[#006c49] hover:text-white transition-colors"
                  aria-label={social}
                >
                  <span className="text-xs font-bold">{social[0]}</span>
                </a>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-600">Siga-nos nas redes</p>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-900 pt-8 text-center text-xs text-gray-600">
          &copy; {currentYear} Academia Kamatambu. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  )
}

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <AboutSection />
      <StatsSection />
      <ContactSection />
      <Footer />
    </main>
  )
}
