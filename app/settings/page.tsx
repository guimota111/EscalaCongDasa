'use client'

import { useState } from 'react'
import { Calendar, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDateShort } from '@/lib/utils'

export default function SettingsPage() {
  const [holidays, setHolidays] = useState<Array<{ id: string; date: string; name: string; type: string }>>([])
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '', type: 'national' as const })
  const [loading, setLoading] = useState(false)

  async function loadHolidays() {
    try {
      const { data, error } = await supabase
        .from('holidays')
        .select('*')
        .order('date')

      if (error) throw error
      setHolidays(data || [])
    } catch (err) {
      console.error('Error loading holidays:', err)
    }
  }

  async function handleAddHoliday(e: React.FormEvent) {
    e.preventDefault()
    if (!newHoliday.date || !newHoliday.name) return

    try {
      setLoading(true)
      const { error } = await supabase
        .from('holidays')
        .insert([
          {
            date: newHoliday.date,
            name: newHoliday.name,
            type: newHoliday.type,
          },
        ])

      if (error) throw error
      setNewHoliday({ date: '', name: '', type: 'national' })
      loadHolidays()
    } catch (err) {
      console.error('Error adding holiday:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteHoliday(id: string) {
    try {
      const { error } = await supabase
        .from('holidays')
        .delete()
        .eq('id', id)

      if (error) throw error
      loadHolidays()
    } catch (err) {
      console.error('Error deleting holiday:', err)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Configurações</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Feriados
        </h2>

        <form onSubmit={handleAddHoliday} className="mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Data *</label>
              <input
                type="date"
                value={newHoliday.date}
                onChange={e => setNewHoliday({ ...newHoliday, date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Nome *</label>
              <input
                type="text"
                value={newHoliday.name}
                onChange={e => setNewHoliday({ ...newHoliday, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ex: Dia do Trabalho"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select
                value={newHoliday.type}
                onChange={e => setNewHoliday({ ...newHoliday, type: e.target.value as 'national' | 'district' })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="national">Nacional</option>
                <option value="district">Distrito</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Adicionar'}
              </button>
            </div>
          </div>
        </form>

        <div>
          <h3 className="font-medium mb-3">Feriados Registrados</h3>
          {holidays.length === 0 ? (
            <p className="text-gray-500 text-sm">Nenhum feriado registrado</p>
          ) : (
            <div className="space-y-2">
              {holidays.map(holiday => (
                <div
                  key={holiday.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium">{holiday.name}</div>
                    <div className="text-sm text-gray-600">
                      {formatDateShort(holiday.date)} • {holiday.type === 'national' ? 'Nacional' : 'Distrito'}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteHoliday(holiday.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
