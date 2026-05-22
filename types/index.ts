export type PathologistType = 'fixed' | 'rotating' | 'weekend_helper'
export type Hospital = 'HOBRA' | 'HAC'
export type SlotType = 'weekday' | 'weekend' | 'holiday'
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

export interface Pathologist {
  id: string
  name: string
  type: PathologistType
  hospitals: Hospital[]
  fixed_days?: string[] // ex: ['wednesday'] para Juliana
  fixed_hospital?: Hospital
  is_juliana: boolean
  active: boolean
  created_at: string
}

export interface ScheduleSlot {
  id: string
  date: string // ISO date
  hospital: Hospital
  pathologist_id?: string
  pathologist?: Pathologist
  slot_type: SlotType
  is_manual_override: boolean
  notes?: string
  created_at: string
}

export interface Vacation {
  id: string
  pathologist_id: string
  start_date: string
  end_date: string
  notes?: string
  created_at: string
}

export interface Holiday {
  id: string
  date: string
  name: string
  type: 'national' | 'district'
  created_at: string
}

export interface RotationCounter {
  id: string
  hospital: Hospital
  day_of_week: DayOfWeek
  pathologist_id: string
  last_assigned_at?: string
  count: number
  updated_at: string
}

export interface ScheduleSwap {
  id: string
  date: string
  hospital: Hospital
  old_pathologist_id?: string
  new_pathologist_id?: string
  reason: string
  created_at: string
}

export interface PathologistStats {
  pathologist_id: string
  name: string
  type: PathologistType
  hobra_count: number
  hac_count: number
  total_weekdays: number
  holiday_count: number
  total_general: number
}

export interface ScheduleConflict {
  date: string
  hospital: Hospital
  type: string // 'consecutive_days', 'unbalanced', etc
  message: string
  severity: 'warning' | 'error'
}
