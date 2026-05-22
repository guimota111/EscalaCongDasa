'use client'

import type { PathologistStats } from '@/types'
import { cn } from '@/lib/utils'

interface StatsTableProps {
  stats: PathologistStats[]
  period?: string
}

export function StatsTable({ stats, period }: StatsTableProps) {
  if (stats.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Nenhuma estatística disponível
      </div>
    )
  }

  // Calcular média
  const avgTotal = stats.reduce((sum, s) => sum + s.total_general, 0) / stats.length

  // Ordenar por total
  const sorted = [...stats].sort((a, b) => b.total_general - a.total_general)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="text-left py-3 px-4 font-semibold">Patologista</th>
            <th className="text-center py-3 px-4 font-semibold">HOBRA</th>
            <th className="text-center py-3 px-4 font-semibold">HAC</th>
            <th className="text-center py-3 px-4 font-semibold">Seg-Qui</th>
            <th className="text-center py-3 px-4 font-semibold">Feriados</th>
            <th className="text-center py-3 px-4 font-semibold">Total</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((stat, idx) => {
            const diff = stat.total_general - avgTotal
            const bgColor = cn(
              diff < -5 && 'bg-green-50',
              diff > 5 && 'bg-orange-50',
              Math.abs(diff) <= 5 && 'bg-yellow-50'
            )

            return (
              <tr
                key={stat.pathologist_id}
                className={cn('border-b border-gray-200 hover:bg-gray-50', bgColor)}
              >
                <td className="py-3 px-4 font-medium">{stat.name}</td>
                <td className="text-center py-3 px-4">{stat.hobra_count}</td>
                <td className="text-center py-3 px-4">{stat.hac_count}</td>
                <td className="text-center py-3 px-4">{stat.total_weekdays}</td>
                <td className="text-center py-3 px-4 text-amber-600">{stat.holiday_count}</td>
                <td className={cn(
                  'text-center py-3 px-4 font-semibold',
                  diff < -5 && 'text-green-700',
                  diff > 5 && 'text-orange-700',
                  Math.abs(diff) <= 5 && 'text-yellow-700'
                )}>
                  {stat.total_general}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {/* Legenda */}
      <div className="mt-4 text-xs text-gray-600 space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-50 border border-green-200"></div>
          <span>Abaixo da média (mais de 5 plantões a menos)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-50 border border-yellow-200"></div>
          <span>Na média (até 5 plantões de diferença)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-50 border border-orange-200"></div>
          <span>Acima da média (mais de 5 plantões a mais)</span>
        </div>
      </div>
    </div>
  )
}
