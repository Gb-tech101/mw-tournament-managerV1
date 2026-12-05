
/**
 * MW Tournament Manager V1
 * Módulo: Calendario
 *
 * Utilidades para manejar fechas
 * y construir un calendario mensual.
 */

// Representa una celda del calendario
export interface CalendarDay {
  date: Date
  dateKey: string
  dayNumber: number
  isCurrentMonth: boolean
  isToday: boolean
}

// Obtener fecha en formato YYYY-MM-DD
// utilizando la zona horaria local.
export function getDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0')

  const day = String(
    date.getDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Obtener el título del mes
export function getMonthTitle(date: Date): string {
  const title = date.toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric'
  })

  return title.charAt(0).toUpperCase() + title.slice(1)
}

// Obtener el mes anterior o siguiente
export function changeMonth(
  date: Date,
  amount: number
): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth() + amount,
    1
  )
}

// Comprobar si dos fechas pertenecen al mismo día
export function isSameDay(
  first: Date,
  second: Date
): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  )
}

// Crear las celdas de un calendario mensual
// La semana comienza el lunes.
export function generateCalendarDays(
  currentMonth: Date
): CalendarDay[] {
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1)

  // JavaScript: domingo = 0
  // Nuestro calendario: lunes = 0
  const startingOffset =
    (firstDay.getDay() + 6) % 7

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate()

  // Completar las semanas del calendario
  const totalCells = Math.ceil(
    (startingOffset + daysInMonth) / 7
  ) * 7

  const today = new Date()

  const days: CalendarDay[] = []

  for (let index = 0; index < totalCells; index++) {
    const date = new Date(
      year,
      month,
      index - startingOffset + 1
    )

    days.push({
      date,
      dateKey: getDateKey(date),
      dayNumber: date.getDate(),
      isCurrentMonth: date.getMonth() === month,
      isToday: isSameDay(date, today)
    })
  }

  return days
}

// Convertir la fecha y hora de un partido
// a una fecha válida de JavaScript.
export function parseMatchDate(
  value: string | null
): Date | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date
}

// Formatear una hora en formato 24 horas
export function formatCalendarTime(
  date: Date
): string {
  return date.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}
