'use client'

import { useState, useEffect } from 'react'
import { PathologistForm } from '@/components/PathologistForm'
import { supabase } from '@/lib/supabase'
import type { Pathologist } from '@/types'
import { Plus, Edit2, Trash2, Loader } from 'lucide-react'

export default function PathologistsPage() {
  const [pathologists, setPathologists] = useState<Pathologist[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    loadPathologists()
  }, [])

  async function loadPathologists() {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('pathologists')
        .select('*')
        .order('name')

      if (error) throw error
      setPathologists(data || [])
    } catch (err) {
      console.error('Error loading pathologists:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(data: Omit<Pathologist, 'id' | 'created_at'>) {
    try {
      if (editingId) {
        const { error } = await supabase
          .from('pathologists')
          .update(data)
          .eq('id', editingId)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('pathologists')
          .insert([data])

        if (error) throw error
      }

      setEditingId(null)
      setShowForm(false)
      loadPathologists()
    } catch (err) {
      console.error('Error saving pathologist:', err)
    }
  }

  async function handleDelete(id: string) {
    if (confirm('Tem certeza que deseja deletar este patologista?')) {
      try {
        const { error } = await supabase
          .from('pathologists')
          .delete()
          .eq('id', id)

        if (error) throw error
        loadPathologists()
      } catch (err) {
        console.error('Error deleting pathologist:', err)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader className="animate-spin w-6 h-6 text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Patologistas</h1>
        <button
          onClick={() => {
            setEditingId(null)
            setShowForm(true)
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Novo Patologista
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pathologists.map(p => (
          <div key={p.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
            <div className="mb-4">
              <h3 className="font-semibold text-lg">{p.name}</h3>
              <div className="flex gap-2 mt-2">
                <span className={`badge ${
                  p.type === 'rotating'
                    ? 'badge-info'
                    : p.type === 'fixed'
                    ? 'badge-warning'
                    : 'badge-success'
                }`}>
                  {p.type === 'rotating'
                    ? 'Rotativo'
                    : p.type === 'fixed'
                    ? 'Fixo'
                    : 'Aux. FDS'}
                </span>
                {p.is_juliana && (
                  <span className="badge badge-danger">Juliana</span>
                )}
              </div>
            </div>

            <div className="text-sm text-gray-600 mb-3 space-y-1">
              <div>
                <strong>Hospitais:</strong> {p.hospitals.join(', ')}
              </div>
              {p.fixed_days && p.fixed_days.length > 0 && (
                <div>
                  <strong>Dias Fixos:</strong> {p.fixed_days.join(', ')}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t">
              <button
                onClick={() => {
                  setEditingId(p.id)
                  setShowForm(true)
                }}
                className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
              >
                <Edit2 className="w-4 h-4" />
                Editar
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded border border-red-200"
              >
                <Trash2 className="w-4 h-4" />
                Deletar
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <PathologistForm
          initialData={editingId ? pathologists.find(p => p.id === editingId) : undefined}
          onSubmit={handleSubmit}
          onClose={() => {
            setShowForm(false)
            setEditingId(null)
          }}
        />
      )}
    </div>
  )
}
