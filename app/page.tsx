'use client'

import { useState, useEffect } from 'react'
import { Calendar } from '@/components/Calendar'
import { supabase } from '@/lib/supabase'
import type { ScheduleSlot, Pathologist, Holiday } from '@/types'
import { format } from 'date-fns'

export default function Dashboard() {
  const [slots, setSlots] = useState<ScheduleSlot[]>([])
  const [pathologists, setPathologists] = useState<Map<string, Pathologist>>(new Map())
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  useEffect(() => {
    loadData()
  }, [year, month])

  async function loadData() {
    try {
      setLoading(true)
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0)

      // Buscar slots
      const { data: slotsData, error: slotsError } = await supabase
        .from('schedule_slots')
        .select('*')
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))

      if (slotsError) throw slotsError
      setSlots(slotsData || [])

      // Buscar patologistas
      const { data: pathData, error: pathError } = await supabase
        .from('pathologists')
        .select('*')

      if (pathError) throw pathError

      const pathMap = new Map<string, Pathologist>()
      ;(pathData || []).forEach(p => {
        pathMap.set(p.id, p)
      })
      setPathologists(pathMap)

      // Buscar feriados
      const { data: holData, error: holError } = await supabase
        .from('holidays')
        .select('*')
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))

      if (holError) throw holError
      setHolidays(holData || [])

      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Carregando calendário...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
        <p className="font-semibold">Erro ao carregar:</p>
        <p className="text-sm">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Escala do Mês</h2>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Atualizar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <Calendar
          year={year}
          month={month}
          slots={slots}
          pathologists={pathologists}
          holidays={holidays}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold mb-2">Estatísticas Rápidas</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Total de Plantões:</span>
              <span className="font-semibold">{slots.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Patologistas Ativos:</span>
              <span className="font-semibold">{pathologists.size}</span>
            </div>
            <div className="flex justify-between">
              <span>Feriados:</span>
              <span className="font-semibold">{holidays.length}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold mb-2">Ações Rápidas</h3>
          <div className="space-y-2">
            <a
              href="/schedule/generate"
              className="block px-4 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 text-sm"
            >
              Gerar Escala
            </a>
            <a
              href="/pathologists"
              className="block px-4 py-2 bg-gray-600 text-white text-center rounded-lg hover:bg-gray-700 text-sm"
            >
              Gerenciar Patologistas
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
