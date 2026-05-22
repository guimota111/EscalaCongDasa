'use client'

import { useState } from 'react'
import { StatsTable } from '@/components/StatsTable'
import type { PathologistStats } from '@/types'

export default function StatsPage() {
  const [period, setPeriod] = useState('month')
  const [stats, setStats] = useState<PathologistStats[]>([])
  const [loading, setLoading] = useState(false)

  async function loadStats() {
    setLoading(true)
    // TODO: Implementar carregamento de estatísticas do banco
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Balanço de Plantões</h1>
        <button
          onClick={loadStats}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Atualizar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4 mb-6">
          <label className="text-sm font-medium">Período:</label>
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="month">Este Mês</option>
            <option value="quarter">Este Trimestre</option>
            <option value="year">Este Ano</option>
            <option value="custom">Personalizado</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">
            Carregando estatísticas...
          </div>
        ) : (
          <StatsTable stats={stats} period={period} />
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Como interpretar:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Verde:</strong> Abaixo da média (mais descanso)</li>
          <li>• <strong>Amarelo:</strong> Na média</li>
          <li>• <strong>Laranja:</strong> Acima da média (mais plantões)</li>
          <li>• <strong>Feriados:</strong> Contabilizados separadamente</li>
        </ul>
      </div>
    </div>
  )
}
