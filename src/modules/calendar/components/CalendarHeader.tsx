
import {
  getMonthTitle
} from '../utils/calendar.utils'

import './CalendarHeader.css'

interface CalendarHeaderProps {
  currentMonth: Date
  onPreviousMonth: () => void
  onNextMonth: () => void
  onToday: () => void
}

export default function CalendarHeader({
  currentMonth,
  onPreviousMonth,
  onNextMonth,
  onToday
}: CalendarHeaderProps) {
  return (
    <header className="calendar-header">
      <div className="calendar-header-info">
        <span className="calendar-header-eyebrow">
          CALENDARIO DE ENFRENTAMIENTOS
        </span>

        <h2 className="calendar-header-title">
          {getMonthTitle(currentMonth)}
        </h2>

        <p className="calendar-header-description">
          Consulta las fechas y horarios de tus
          próximos enfrentamientos.
        </p>
      </div>

      <div className="calendar-header-actions">
        <button
          type="button"
          className="calendar-header-today"
          onClick={onToday}
        >
          Hoy
        </button>

        <button
          type="button"
          className="calendar-header-nav"
          onClick={onPreviousMonth}
          aria-label="Mes anterior"
          title="Mes anterior"
        >
          ‹
        </button>

        <button
          type="button"
          className="calendar-header-nav"
          onClick={onNextMonth}
          aria-label="Mes siguiente"
          title="Mes siguiente"
        >
          ›
        </button>
      </div>
    </header>
  )
}
