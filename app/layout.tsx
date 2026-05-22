import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EscalaCongDasa - Gerenciador de Plantões',
  description: 'Sistema de gerenciamento de escalas de plantão de patologistas DASA',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-gray-50">
        <nav className="bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              🏥 EscalaCongDasa
            </h1>
            <div className="flex gap-6">
              <a href="/" className="text-gray-700 hover:text-gray-900 font-medium text-sm">
                Dashboard
              </a>
              <a href="/pathologists" className="text-gray-700 hover:text-gray-900 font-medium text-sm">
                Patologistas
              </a>
              <a href="/schedule/generate" className="text-gray-700 hover:text-gray-900 font-medium text-sm">
                Gerar Escala
              </a>
              <a href="/stats" className="text-gray-700 hover:text-gray-900 font-medium text-sm">
                Estatísticas
              </a>
              <a href="/settings" className="text-gray-700 hover:text-gray-900 font-medium text-sm">
                Configurações
              </a>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
