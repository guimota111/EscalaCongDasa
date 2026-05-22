'use client'

import { useState } from 'react'
import { ConflictViewer } from '@/components/ConflictViewer'
import { Calendar } from '@/components/Calendar'
import { generateSchedule } from '@/lib/schedule-generator'
import { supabase } from '@/lib/supabase'
import type { ScheduleSlot, ScheduleConflict } from '@/types'
import { Loader } from 'lucide-react'

export default function GenerateSchedulePage() {
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [slots, setSlots] = useState<ScheduleSlot[]>([])
  const [conflicts, setConflicts] = useState<ScheduleConflict[]>([])
  const [loading, setLoading] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleGenerate() {
    try {
      setLoading(true)
      setSaved(false)
      const result = await generateSchedule(year, month)
      setSlots(result.slots)
      setConflicts(result.conflicts)
      setPreviewMode(true)
    } catch (err) {
      console.error('Error generating schedule:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    try {
      setLoading(true)

      // Deletar escala anterior para esse mês
      const { error: deleteError } = await supabase
        .from('schedule_slots')
        .delete()
        .gte('date', `${year}-${String(month).padStart(2, '0')}-01`)
        .lt('date', `${year}-${String(month + 1).padStart(2, '0')}-01`)

      if (deleteError) throw deleteError

      // Inserir nova escala
      const { error: insertError } = await supabase
        .from('schedule_slots')
        .insert(slots)

      if (insertError) throw insertError

      setSaved(true)
      setPreviewMode(false)
      setSlots([])
      setConflicts([])
    } catch (err) {
      console.error('Error saving schedule:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Gerar Escala</h1>

      {!previewMode ? (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium mb-2">Ano</label>
              <input
                type="number"
                value={year}
                onChange={e => setYear(parseInt(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Mês</label>
              <select
                value={month}
                onChange={e => setMonth(parseInt(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg"
              >
                {[
                  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
                ].map((m, i) => (
                  <option key={i} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader className="w-4 h-4 animate-spin" />}
              {loading ? 'Gerando...' : 'Gerar Escala'}
            </button>
          </div>

          {saved && (
            <div className="mt-4 p-3 bg-green-100 border border-green-300 text-green-800 rounded-lg">
              ✓ Escala salva com sucesso!
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex gap-2">
            <button
              onClick={() => setPreviewMode(false)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              ← Voltar
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar Escala'}
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Preview da Escala</h2>
            <Calendar
              year={year}
              month={month}
              slots={slots}
              pathologists={new Map()}
              holidays={[]}
            />
          </div>

          {conflicts.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Problemas Detectados</h2>
              <ConflictViewer conflicts={conflicts} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
