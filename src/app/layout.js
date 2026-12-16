import './globals.css'
import { Poppins, Montserrat } from 'next/font/google'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
})

export const metadata = {
  title: {
    default: 'Academia Kamatambu - Gestão de Formação Profissional',
    template: '%s | Academia Kamatambu',
  },
  description: 'Plataforma completa para gestão de cursos, formadores, turmas e métricas de desempenho da Academia Kamatambu. Centro de Formação Profissional em Luanda, Angola.',
  keywords: ['academia', 'formação profissional', 'gestão educacional', 'cursos', 'Luanda', 'Angola', 'Kamatambu'],
  authors: [{ name: 'Academia Kamatambu' }],
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'Academia Kamatambu - Gestão de Formação Profissional',
    description: 'Plataforma completa para gestão de cursos, formadores, turmas e métricas de desempenho.',
    type: 'website',
    locale: 'pt_AO',
    siteName: 'Academia Kamatambu',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt" className={`${poppins.variable} ${montserrat.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
