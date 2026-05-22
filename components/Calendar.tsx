'use client'

import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSunday, isSaturday, isFriday } from 'date-fns'
import { pt } from 'date-fns/locale'
import type { ScheduleSlot, Pathologist, Holiday } from '@/types'
import { formatDate, getDayName, isHoliday, cn, getColorForHospital } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

interface CalendarProps {
  year: number
  month: number
  slots: ScheduleSlot[]
  pathologists: Map<string, Pathologist>
  holidays: Holiday[]
  onSlotClick?: (date: string, hospital: 'HOBRA' | 'HAC') => void
}

export function Calendar({
  year,
  month,
  slots,
  pathologists,
  holidays,
  onSlotClick,
}: CalendarProps) {
  const startDate = startOfMonth(new Date(year, month - 1))
  const endDate = endOfMonth(startDate)
  const daysInMonth = eachDayOfInterval({ start: startDate, end: endDate })

  // Agrupar dias por semana
  const weeks: Date[][] = []
  let currentWeek: Date[] = []

  // Preencher os dias antes da primeira semana
  for (let i = 0; i < startDate.getDay(); i++) {
    currentWeek.push(new Date(0))
  }

  for (const day of daysInMonth) {
    currentWeek.push(day)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }

  if (currentWeek.length > 0) {
    // Preencher os dias depois da última semana
    while (currentWeek.length < 7) {
      currentWeek.push(new Date(0))
    }
    weeks.push(currentWeek)
  }

  const slotMap = new Map<string, ScheduleSlot>()
  slots.forEach(slot => {
    slotMap.set(`${slot.date}-${slot.hospital}`, slot)
  })

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-4">
        {format(startDate, 'MMMM yyyy', { locale: pt })}
      </h2>

      {/* Cabeçalho dos dias da semana */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'].map(day => (
          <div key={day} className="text-center font-semibold text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Células do calendário */}
      <div className="grid grid-cols-7 gap-1">
        {weeks.map((week, weekIdx) =>
          week.map((day, dayIdx) => {
            const isValidDay = day.getTime() > 0 && day >= startDate && day <= endDate
            const dateStr = isValidDay ? format(day, 'yyyy-MM-dd') : ''
            const isWeekendDay = isValidDay && (isSaturday(day) || isSunday(day))
            const dayHoliday = isValidDay ? holidays.find(h => h.date === dateStr) : null

            return (
              <div
                key={`${weekIdx}-${dayIdx}`}
                className={cn(
                  'min-h-32 border rounded-lg p-2',
                  !isValidDay && 'bg-gray-50',
                  isValidDay && isWeekendDay && 'bg-gray-100',
                  isValidDay && !isWeekendDay && 'bg-white',
                  dayHoliday && 'bg-amber-50 border-amber-300'
                )}
              >
                {isValidDay && (
                  <>
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-sm">{format(day, 'd')}</span>
                      {dayHoliday && (
                        <AlertCircle className="w-4 h-4 text-amber-600" title={dayHoliday.name} />
                      )}
                    </div>

                    {/* HOBRA */}
                    <DaySlot
                      date={dateStr}
                      hospital="HOBRA"
                      slot={slotMap.get(`${dateStr}-HOBRA`)}
                      pathologists={pathologists}
                      onClickSlot={onSlotClick}
                    />

                    {/* HAC */}
                    <DaySlot
                      date={dateStr}
                      hospital="HAC"
                      slot={slotMap.get(`${dateStr}-HAC`)}
                      pathologists={pathologists}
                      onClickSlot={onSlotClick}
                    />
                  </>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

interface DaySlotProps {
  date: string
  hospital: 'HOBRA' | 'HAC'
  slot?: ScheduleSlot
  pathologists: Map<string, Pathologist>
  onClickSlot?: (date: string, hospital: 'HOBRA' | 'HAC') => void
}

function DaySlot({ date, hospital, slot, pathologists, onClickSlot }: DaySlotProps) {
  const pathologist = slot?.pathologist_id ? pathologists.get(slot.pathologist_id) : null

  return (
    <button
      onClick={() => onClickSlot?.(date, hospital)}
      className={cn(
        'text-left text-xs mb-1 p-1 rounded w-full',
        'border border-gray-200 hover:border-gray-400 cursor-pointer',
        hospital === 'HOBRA' ? 'bg-blue-50 text-blue-900' : 'bg-red-50 text-red-900',
        slot?.is_manual_override && 'border-2 border-yellow-400'
      )}
      title={pathologist ? `${pathologist.name} - ${hospital}` : `Sem escala - ${hospital}`}
    >
      <div className="font-semibold text-xs mb-0.5">{hospital}</div>
      <div className="truncate">
        {pathologist ? pathologist.name.split(' ')[0] : '—'}
      </div>
    </button>
  )
}
