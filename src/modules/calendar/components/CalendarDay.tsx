
import type {
  CalendarDay as CalendarDayData
} from '../utils/calendar.utils'

import type {
  CalendarEvent
} from '../services/calendar.service'

import {
  formatCalendarTime
} from '../utils/calendar.utils'

import './CalendarDay.css'

interface CalendarDayProps {
  day: CalendarDayData
  events: CalendarEvent[]
  onSelectEvent?: (event: CalendarEvent) => void
}

export default function CalendarDay({
  day,
  events,
  onSelectEvent
}: CalendarDayProps) {

  const dayClasses = [
    'calendar-day',
    day.isCurrentMonth
      ? 'calendar-day-current'
      : 'calendar-day-outside',
    day.isToday ? 'calendar-day-today' : ''
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={dayClasses}>
      <div className="calendar-day-header">
        <span className="calendar-day-number">
          {day.dayNumber}
        </span>

        {events.length > 0 && (
          <span className="calendar-day-count">
            {events.length}
          </span>
        )}
      </div>

      <div className="calendar-day-events">
        {events.map(event => (
          <button
            key={event.id}
            type="button"
            className="calendar-day-event"
            onClick={() => onSelectEvent?.(event)}
            title={`${event.match.myTeam} vs ${event.match.opponent}`}
          >
            <span className="calendar-event-time">
              {formatCalendarTime(event.date)}
              {' · '}
              {event.match.format}
            </span>

            <span className="calendar-event-teams">
              {event.match.myTeam}
              {' vs '}
              {event.match.opponent}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
