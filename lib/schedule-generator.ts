import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSunday, isSaturday, isFriday, getDay, parseISO, isWithinInterval } from 'date-fns'
import { pt } from 'date-fns/locale'
import type { Pathologist, ScheduleSlot, Holiday, ScheduleConflict, Vacation } from '@/types'
import { supabase } from './supabase'

/**
 * Gera a escala para um mês específico
 */
export async function generateSchedule(year: number, month: number) {
  try {
    // 1. Buscar patologistas ativos
    const { data: pathologists, error: pathError } = await supabase
      .from('pathologists')
      .select('*')
      .eq('active', true)

    if (pathError) throw pathError

    // 2. Buscar férias do mês
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)

    const { data: vacations, error: vacError } = await supabase
      .from('vacations')
      .select('*')
      .gte('end_date', format(startDate, 'yyyy-MM-dd'))
      .lte('start_date', format(endDate, 'yyyy-MM-dd'))

    if (vacError) throw vacError

    // 3. Buscar feriados do mês
    const { data: holidays, error: holError } = await supabase
      .from('holidays')
      .select('*')
      .gte('date', format(startDate, 'yyyy-MM-dd'))
      .lte('date', format(endDate, 'yyyy-MM-dd'))

    if (holError) throw holError

    // 4. Gerar escala
    const schedule = await generateScheduleLogic(
      startDate,
      endDate,
      pathologists || [],
      vacations || [],
      holidays || []
    )

    return schedule
  } catch (error) {
    console.error('Error generating schedule:', error)
    throw error
  }
}

/**
 * Lógica principal de geração da escala
 */
async function generateScheduleLogic(
  startDate: Date,
  endDate: Date,
  pathologists: Pathologist[],
  vacations: Vacation[],
  holidays: Holiday[]
) {
  const slots: ScheduleSlot[] = []
  const conflicts: ScheduleConflict[] = []

  // Separar patologistas por tipo
  const rotativos = pathologists.filter(p => p.type === 'rotating')
  const fixos = pathologists.filter(p => p.type === 'fixed')
  const auxiliares = pathologists.filter(p => p.type === 'weekend_helper')
  const juliana = pathologists.find(p => p.is_juliana)

  // Obter filas de rodízio atuais
  let weekdayQueueHAC = rotativos.filter(p => p.hospitals.includes('HAC'))
  let weekdayQueueHOBRA = rotativos.filter(p => p.hospitals.includes('HOBRA'))
  let weekendQueue = rotativos.filter(p => p.hospitals.includes('HOBRA') || p.hospitals.includes('HAC'))

  // Todos os dias do mês
  const daysInMonth = eachDayOfInterval({ start: startDate, end: endDate })
  const holidaySet = new Set(holidays.map(h => h.date))

  // Agrupar fins de semana (Sex + Sáb + Dom)
  const weekends = getWeekendGroups(daysInMonth)

  // PROCESSING FINS DE SEMANA
  for (const weekend of weekends) {
    const [friday, saturday, sunday] = weekend
    const isHoliday = holidaySet.has(format(friday, 'yyyy-MM-dd')) ||
                      holidaySet.has(format(saturday, 'yyyy-MM-dd')) ||
                      holidaySet.has(format(sunday, 'yyyy-MM-dd'))

    // HAC: mesma pessoa sexta + sábado + domingo
    const hacAssignee = getNextAvailablePathologist(weekendQueue, friday, vacations)
    if (hacAssignee) {
      slots.push(createSlot(friday, 'HAC', hacAssignee.id, 'weekend', isHoliday))
      slots.push(createSlot(saturday, 'HAC', hacAssignee.id, 'weekend', isHoliday))
      slots.push(createSlot(sunday, 'HAC', hacAssignee.id, 'weekend', isHoliday))
      rotateQueue(weekendQueue, hacAssignee)
    }

    // HOBRA: verificar se é FDS de Juliana
    if (juliana && isJulianaWeekend(saturday, juliana)) {
      // Juliana cobre sábado e domingo
      slots.push(createSlot(saturday, 'HOBRA', juliana.id, 'weekend', isHoliday))
      slots.push(createSlot(sunday, 'HOBRA', juliana.id, 'weekend', isHoliday))

      // Sexta do HOBRA vai para auxiliar ou rotativo disponível
      const fridayAssignee = getNextAvailablePathologist(weekendQueue, friday, vacations)
      if (fridayAssignee) {
        slots.push(createSlot(friday, 'HOBRA', fridayAssignee.id, 'weekend', isHoliday))
        rotateQueue(weekendQueue, fridayAssignee)
      }
    } else {
      // Fim de semana normal do HOBRA
      const hobraAssignee = getNextAvailablePathologist(weekendQueue, friday, vacations)
      if (hobraAssignee) {
        slots.push(createSlot(friday, 'HOBRA', hobraAssignee.id, 'weekend', isHoliday))
        slots.push(createSlot(saturday, 'HOBRA', hobraAssignee.id, 'weekend', isHoliday))
        slots.push(createSlot(sunday, 'HOBRA', hobraAssignee.id, 'weekend', isHoliday))
        rotateQueue(weekendQueue, hobraAssignee)
      }
    }
  }

  // PROCESSAMENTO DIAS ÚTEIS (Seg-Qui)
  for (const day of daysInMonth) {
    const dayOfWeek = getDay(day)
    const dateStr = format(day, 'yyyy-MM-dd')
    const isHoliday = holidaySet.has(dateStr)
    const slotType = isHoliday ? 'holiday' : 'weekday'

    // Pular fins de semana
    if (dayOfWeek === 6 || dayOfWeek === 0) continue

    const dayName = format(day, 'EEEE', { locale: pt }).toLowerCase()

    // HOBRA - QUARTA (sempre Juliana)
    if (dayName === 'quarta-feira' && juliana) {
      slots.push(createSlot(day, 'HOBRA', juliana.id, slotType, false))
      continue
    }

    // HAC - SEGUNDA
    if (dayName === 'segunda-feira') {
      const assignee = getNextAvailablePathologist(weekdayQueueHAC, day, vacations)
      if (assignee) {
        slots.push(createSlot(day, 'HAC', assignee.id, slotType, false))
        rotateQueue(weekdayQueueHAC, assignee)
      }
      continue
    }

    // HOBRA - SEGUNDA
    if (dayName === 'segunda-feira') {
      const assignee = getNextAvailablePathologist(weekdayQueueHOBRA, day, vacations)
      if (assignee) {
        slots.push(createSlot(day, 'HOBRA', assignee.id, slotType, false))
        rotateQueue(weekdayQueueHOBRA, assignee)
      }
      continue
    }

    // HAC - QUARTA
    if (dayName === 'quarta-feira') {
      const assignee = getNextAvailablePathologist(weekdayQueueHAC, day, vacations)
      if (assignee) {
        slots.push(createSlot(day, 'HAC', assignee.id, slotType, false))
        rotateQueue(weekdayQueueHAC, assignee)
      }
      continue
    }

    // TERÇAS E QUINTAS - distribuição balanceada
    const assignee = getNextAvailablePathologist(rotativos, day, vacations)
    if (assignee) {
      const hospital = getHospitalForDay(assignee, day, rotativos)
      slots.push(createSlot(day, hospital, assignee.id, slotType, false))
      rotateQueue(rotativos, assignee)
    }
  }

  return { slots, conflicts }
}

/**
 * Agrupa os fins de semana (sexta + sábado + domingo)
 */
function getWeekendGroups(days: Date[]): Date[][] {
  const groups: Date[][] = []
  let i = 0

  while (i < days.length) {
    const day = days[i]
    if (isFriday(day)) {
      const saturday = days[i + 1]
      const sunday = days[i + 2]
      if (saturday && sunday) {
        groups.push([day, saturday, sunday])
        i += 3
      } else {
        i++
      }
    } else {
      i++
    }
  }

  return groups
}

/**
 * Verifica se é um dos fins de semana de Juliana (FDS1 ou FDS2)
 */
function isJulianaWeekend(saturday: Date, juliana: Pathologist): boolean {
  // FDS1: semanas com números pares
  // FDS2: semanas com números ímpares
  if (!juliana.is_juliana) return false

  const weekNumber = Math.ceil(saturday.getDate() / 7)
  // Alternando entre pares (semanas 2, 4) e ímpares (semanas 1, 3)
  // Implementação simplificada - ajustar conforme regra específica
  return weekNumber % 2 === 0
}

/**
 * Obtém o próximo patologista disponível da fila
 */
function getNextAvailablePathologist(
  queue: Pathologist[],
  date: Date,
  vacations: Vacation[]
): Pathologist | undefined {
  const dateStr = format(date, 'yyyy-MM-dd')

  for (const pathologist of queue) {
    const isOnVacation = vacations.some(v =>
      v.pathologist_id === pathologist.id &&
      isWithinInterval(parseISO(dateStr), {
        start: parseISO(v.start_date),
        end: parseISO(v.end_date),
      })
    )

    if (!isOnVacation) {
      return pathologist
    }
  }

  return undefined
}

/**
 * Move um patologista para o final da fila (rodízio)
 */
function rotateQueue(queue: Pathologist[], pathologist: Pathologist): void {
  const index = queue.findIndex(p => p.id === pathologist.id)
  if (index > -1) {
    queue.splice(index, 1)
    queue.push(pathologist)
  }
}

/**
 * Define qual hospital o patologista vai trabalhar
 */
function getHospitalForDay(
  pathologist: Pathologist,
  date: Date,
  rotativos: Pathologist[]
): 'HOBRA' | 'HAC' {
  if (pathologist.hospitals.length === 1) {
    return pathologist.hospitals[0] as 'HOBRA' | 'HAC'
  }
  // Distribuição alternada se trabalha em ambos
  return date.getDate() % 2 === 0 ? 'HOBRA' : 'HAC'
}

/**
 * Cria um objeto de slot de escala
 */
function createSlot(
  date: Date,
  hospital: 'HOBRA' | 'HAC',
  pathologistId: string | undefined,
  slotType: 'weekday' | 'weekend' | 'holiday',
  isManualOverride: boolean = false
): ScheduleSlot {
  return {
    id: `${format(date, 'yyyy-MM-dd')}-${hospital}`,
    date: format(date, 'yyyy-MM-dd'),
    hospital,
    pathologist_id: pathologistId,
    slot_type: slotType,
    is_manual_override: isManualOverride,
    created_at: new Date().toISOString(),
  }
}

/**
 * Calcula estatísticas de plantões por patologista
 */
export async function calculateStats(
  pathologistId: string,
  startDate: Date,
  endDate: Date
) {
  const { data: slots, error } = await supabase
    .from('schedule_slots')
    .select('*')
    .eq('pathologist_id', pathologistId)
    .gte('date', format(startDate, 'yyyy-MM-dd'))
    .lte('date', format(endDate, 'yyyy-MM-dd'))

  if (error) throw error

  const hobra = slots?.filter(s => s.hospital === 'HOBRA').length || 0
  const hac = slots?.filter(s => s.hospital === 'HAC').length || 0
  const weekdays = slots?.filter(s => s.slot_type === 'weekday').length || 0
  const holidays = slots?.filter(s => s.slot_type === 'holiday').length || 0
  const weekends = slots?.filter(s => s.slot_type === 'weekend').length || 0

  return {
    hobra,
    hac,
    weekdays,
    holidays,
    weekends,
    total: slots?.length || 0,
  }
}
