'use client'

import { useState } from 'react'
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react'
import type { ScheduleConflict } from '@/types'

interface ConflictViewerProps {
  conflicts: ScheduleConflict[]
}

export function ConflictViewer({ conflicts }: ConflictViewerProps) {
  if (conflicts.length === 0) {
    return (
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
        <CheckCircle className="w-5 h-5 text-green-600" />
        <span className="text-sm text-green-800">Nenhum conflito detectado!</span>
      </div>
    )
  }

  const errors = conflicts.filter(c => c.severity === 'error')
  const warnings = conflicts.filter(c => c.severity === 'warning')

  return (
    <div className="space-y-2">
      {errors.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-red-700 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            Erros ({errors.length})
          </h3>
          <div className="space-y-1">
            {errors.map((conflict, idx) => (
              <div
                key={idx}
                className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700"
              >
                <strong>{conflict.date}</strong> - {conflict.hospital}: {conflict.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-amber-700 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" />
            Avisos ({warnings.length})
          </h3>
          <div className="space-y-1">
            {warnings.map((conflict, idx) => (
              <div
                key={idx}
                className="p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-700"
              >
                <strong>{conflict.date}</strong> - {conflict.hospital}: {conflict.message}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
