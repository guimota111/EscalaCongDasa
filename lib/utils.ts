import { format, parse } from 'date-fns'
import { pt } from 'date-fns/locale'

export function getDayName(date: Date | string): string {
  const d = typeof date === 'string' ? parse(date, 'yyyy-MM-dd', new Date()) : date
  return format(d, 'EEEE', { locale: pt })
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parse(date, 'yyyy-MM-dd', new Date()) : date
  return format(d, "dd 'de' MMMM 'de' yyyy", { locale: pt })
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? parse(date, 'yyyy-MM-dd', new Date()) : date
  return format(d, 'dd/MM/yyyy')
}

export function isWeekend(date: Date | string): boolean {
  const d = typeof date === 'string' ? parse(date, 'yyyy-MM-dd', new Date()) : date
  const day = d.getDay()
  return day === 0 || day === 6
}

export function isHoliday(date: Date | string, holidays: { date: string }[]): boolean {
  const dateStr = typeof date === 'string' ? date : format(date, 'yyyy-MM-dd')
  return holidays.some(h => h.date === dateStr)
}

export function getMonthYear(year: number, month: number): string {
  const date = new Date(year, month - 1, 1)
  return format(date, 'MMMM yyyy', { locale: pt })
}

export function getWeekNumber(date: Date | string): number {
  const d = typeof date === 'string' ? parse(date, 'yyyy-MM-dd', new Date()) : date
  const firstDayOfYear = new Date(d.getFullYear(), 0, 1)
  const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

export function getColorForHospital(hospital: string): string {
  return hospital === 'HOBRA' ? 'bg-hobra text-white' : 'bg-hac text-white'
}

export function getColorForSlotType(slotType: string, isHoliday: boolean = false): string {
  if (isHoliday) return 'bg-amber-100'
  if (slotType === 'weekend') return 'bg-gray-100'
  return 'bg-white'
}

export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
