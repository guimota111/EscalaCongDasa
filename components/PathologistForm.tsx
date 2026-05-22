'use client'

import { useState } from 'react'
import type { Pathologist } from '@/types'
import { X } from 'lucide-react'

interface PathologistFormProps {
  onSubmit: (data: Omit<Pathologist, 'id' | 'created_at'>) => Promise<void>
  initialData?: Pathologist
  onClose?: () => void
}

export function PathologistForm({ onSubmit, initialData, onClose }: PathologistFormProps) {
  const [name, setName] = useState(initialData?.name ?? '')
  const [type, setType] = useState(initialData?.type ?? 'rotating')
  const [hospitals, setHospitals] = useState(initialData?.hospitals ?? ['HOBRA', 'HAC'])
  const [isJuliana, setIsJuliana] = useState(initialData?.is_juliana ?? false)
  const [fixedDays, setFixedDays] = useState(initialData?.fixed_days?.join(', ') ?? '')
  const [fixedHospital, setFixedHospital] = useState(initialData?.fixed_hospital ?? 'HOBRA')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleHospitalChange = (hospital: 'HOBRA' | 'HAC') => {
    setHospitals(prev =>
      prev.includes(hospital)
        ? prev.filter(h => h !== hospital)
        : [...prev, hospital]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Nome é obrigatório')
      return
    }

    try {
      setLoading(true)
      await onSubmit({
        name,
        type: type as 'fixed' | 'rotating' | 'weekend_helper',
        hospitals: hospitals as ('HOBRA' | 'HAC')[],
        is_juliana: isJuliana,
        fixed_days: fixedDays
          .split(',')
          .map(d => d.trim().toLowerCase())
          .filter(Boolean),
        fixed_hospital: fixedHospital as 'HOBRA' | 'HAC',
        active: true,
      })
      onClose?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">
            {initialData ? 'Editar Patologista' : 'Novo Patologista'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-800 rounded text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Nome *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nome completo"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tipo *</label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="rotating">Rotativo</option>
              <option value="fixed">Fixo</option>
              <option value="weekend_helper">Auxiliar de FDS</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Hospitais</label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={hospitals.includes('HOBRA')}
                  onChange={() => handleHospitalChange('HOBRA')}
                  className="mr-2"
                />
                <span className="text-sm">HOBRA</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={hospitals.includes('HAC')}
                  onChange={() => handleHospitalChange('HAC')}
                  className="mr-2"
                />
                <span className="text-sm">HAC</span>
              </label>
            </div>
          </div>

          {type === 'fixed' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Dias fixos (ex: quarta, segunda)</label>
                <input
                  type="text"
                  value={fixedDays}
                  onChange={e => setFixedDays(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Digite separado por vírgula"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Hospital do dia fixo</label>
                <select
                  value={fixedHospital}
                  onChange={e => setFixedHospital(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="HOBRA">HOBRA</option>
                  <option value="HAC">HAC</option>
                </select>
              </div>
            </>
          )}

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={isJuliana}
              onChange={e => setIsJuliana(e.target.checked)}
              className="mr-2"
            />
            <span className="text-sm font-medium">É a Juliana (regras especiais)</span>
          </label>

          <div className="flex gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
