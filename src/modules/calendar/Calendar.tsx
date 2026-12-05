
import { useMemo, useState } from 'react'

import CalendarHeader from './components/CalendarHeader'
import CalendarDay from './components/CalendarDay'

import {
  calendarService
} from './services/calendar.service'

import type {
  CalendarEvent
} from './services/calendar.service'

import {
  changeMonth,
  generateCalendarDays,
  formatCalendarTime
} from './utils/calendar.utils'

import { matchService } from '../matches/services/match.service'
import { tournamentService } from '../tournaments/services/tournament.service'

import './Calendar.css'

const WEEK_DAYS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo'
]

interface CalendarProps {
  onNavigateToMatches: (matchId: string) => void
}

export default function Calendar({
  onNavigateToMatches
}: CalendarProps) {

    // Mes que estamos visualizando
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date()
  )

  // Datos reales guardados
  const [calendarData] = useState(
    () => calendarService.getCalendarData()
  )

  // Partidos y torneos registrados
  const [matches] = useState(
    () => matchService.getAll()
  )

  const [tournaments] = useState(
    () => tournamentService.getAll()
  )

  // Partido seleccionado
  const [selectedEvent, setSelectedEvent] =
    useState<CalendarEvent | null>(null)

  // Generar los días del mes
  const calendarDays = useMemo(
    () => generateCalendarDays(currentMonth),
    [currentMonth]
  )

  // Partidos correspondientes al mes visible
  const monthlyEvents = useMemo(
    () =>
      calendarData.events.filter(event =>
        event.date.getFullYear() ===
          currentMonth.getFullYear() &&
        event.date.getMonth() ===
          currentMonth.getMonth()
      ),
    [calendarData, currentMonth]
  )

  
  // ==========================================
  // PRÓXIMOS PARTIDOS PROGRAMADOS
  // ==========================================

  const upcomingEvents = useMemo(() => {
    const now = new Date()

    return calendarData.events
      .filter(event => {
        const isUpcoming = event.date.getTime() >= now.getTime()

        const isPendingResult =
          event.match.result === 'pending'

        return isUpcoming && isPendingResult
      })
      .sort(
        (a, b) =>
          a.date.getTime() - b.date.getTime()
      )
      .slice(0, 5)
  }, [calendarData])

  
  // ==========================================
  // PARTIDOS SIN HORARIO CONFIRMADO
  // ==========================================

  const unscheduledMatches = useMemo(() => {
    return matches
      .filter(match => {
        const hasPendingResult =
          match.result === 'pending'

        const needsScheduling =
          match.status === 'waiting' ||
          match.status === 'scheduling'

        return hasPendingResult && needsScheduling
      })
      .sort(
        (a, b) =>
          b.createdAt.localeCompare(a.createdAt)
      )
  }, [matches])

  // Obtener el nombre del torneo
  function getMatchTournamentName(tournamentId: string) {
    return tournaments.find(
      tournament => tournament.id === tournamentId
    )?.name ?? 'Torneo no disponible'
  }

  // Traducir el estado del partido
  function getSchedulingStatus(
    status: 'waiting' | 'scheduling' | 'scheduled'
  ) {
    switch (status) {
      case 'waiting':
        return 'Esperando rival'

      case 'scheduling':
        return 'Acordando horario'

      case 'scheduled':
        return 'Horario acordado'
    }
  }


  function handlePreviousMonth() {
    setCurrentMonth(previous =>
      changeMonth(previous, -1)
    )
    setSelectedEvent(null)
  }

  function handleNextMonth() {
    setCurrentMonth(previous =>
      changeMonth(previous, 1)
    )
    setSelectedEvent(null)
  }

  function handleToday() {
    setCurrentMonth(new Date())
    setSelectedEvent(null)
  }

  return (
    <div className="calendar-page">
      <CalendarHeader
        currentMonth={currentMonth}
        onPreviousMonth={handlePreviousMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
      />

      <section className="calendar-summary">
        <div className="calendar-summary-item">
          <span>Partidos del mes</span>
          <strong>{monthlyEvents.length}</strong>
        </div>

        <div className="calendar-summary-item">
          <span>Total programados</span>
          <strong>{calendarData.totalScheduled}</strong>
        </div>

        <div className="calendar-summary-item">
          <span>Días con partidos</span>
          <strong>
            {new Set(
              monthlyEvents.map(event => event.dateKey)
            ).size}
          </strong>
        </div>
      </section>

      <section className="calendar-container">
        <div className="calendar-weekdays">
          {WEEK_DAYS.map(day => (
            <div
              className="calendar-weekday"
              key={day}
            >
              {day}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {calendarDays.map(day => (
            <CalendarDay
              key={day.dateKey}
              day={day}
              events={
                calendarData.eventsByDate[day.dateKey] ?? []
              }
              onSelectEvent={setSelectedEvent}
            />
          ))}
        </div>
      </section>
      

      
      {/* =====================================
          PRÓXIMOS ENFRENTAMIENTOS
          ===================================== */}

      <section className="calendar-upcoming">

        <div className="calendar-upcoming-header">
          <h3>Próximos enfrentamientos</h3>
          <span>
            {upcomingEvents.length} próximos
          </span>
        </div>

        {upcomingEvents.length === 0 ? (

          <div className="calendar-upcoming-empty">
            No tienes próximos partidos programados.
          </div>

        ) : (

          <div className="calendar-upcoming-list">

            {upcomingEvents.map(event => (

              <article
                key={event.match.id}
                className="calendar-upcoming-item"
              >

                <div className="calendar-upcoming-date">

                  <strong>
                    {event.date.toLocaleDateString('es-PE', {
                      day: '2-digit'
                    })}
                  </strong>

                  <span>
                    {event.date.toLocaleDateString('es-PE', {
                      month: 'short'
                    })}
                  </span>

                </div>

                <div className="calendar-upcoming-info">

                  <strong>
                    {event.match.myTeam}
                    {' vs '}
                    {event.match.opponent}
                  </strong>

                  <span>
                    {event.tournament?.name ??
                      'Torneo no disponible'}
                    {' · '}
                    {event.match.format}
                  </span>

                </div>

                <div className="calendar-upcoming-time">
                  {formatCalendarTime(event.date)}
                </div>

              </article>

            ))}

          </div>

        )}

      </section>
      
      
      {/* =====================================
          PARTIDOS POR COORDINAR
          ===================================== */}

      <section className="calendar-unscheduled">

        <div className="calendar-unscheduled-header">
          <h3>Partidos por coordinar</h3>

          <span>
            {unscheduledMatches.length} pendientes
          </span>
        </div>

        {unscheduledMatches.length === 0 ? (

          <div className="calendar-unscheduled-empty">
            No tienes partidos pendientes de coordinación.
          </div>

        ) : (

          <div className="calendar-unscheduled-list">

            {unscheduledMatches.map(match => (

              <article
                key={match.id}
                className="calendar-unscheduled-item"
              >

                <div className="calendar-unscheduled-info">

                  <strong>
                    {match.myTeam}
                    {' vs '}
                    {match.opponent}
                  </strong>

                  <span>
                    {getMatchTournamentName(match.tournamentId)}
                    {' · '}
                    {match.format}
                  </span>

                </div>

                <span
                  className={
                    `calendar-unscheduled-status status-${match.status}`
                  }
                >
                  {getSchedulingStatus(match.status)}
                </span>
                
                <button
                  type="button"
                  className="calendar-go-to-matches"
                  onClick={() => onNavigateToMatches(match.id)}
                >
                  Gestionar partido
                </button>

              </article>

            ))}

          </div>

        )}

      </section>

      {selectedEvent && (
        <section className="calendar-details">
          <div className="calendar-details-heading">
            <h3>Detalles del enfrentamiento</h3>

            <button
              type="button"
              className="calendar-details-close"
              onClick={() => setSelectedEvent(null)}
              aria-label="Cerrar detalles"
            >
              ×
            </button>
          </div>

          <div className="calendar-details-content">
            <div>
              <span>Enfrentamiento</span>
              <strong>
                {selectedEvent.match.myTeam}
                {' vs '}
                {selectedEvent.match.opponent}
              </strong>
            </div>

            <div>
              <span>Torneo</span>
              <strong>
                {selectedEvent.tournament?.name ??
                  'Torneo no disponible'}
              </strong>
            </div>

            <div>
              <span>Formato</span>
              <strong>
                {selectedEvent.match.format}
              </strong>
            </div>

            <div>
              <span>Fecha</span>
              <strong>
                {selectedEvent.date.toLocaleDateString(
                  'es-PE',
                  {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  }
                )}
              </strong>
            </div>

            <div>
              <span>Hora</span>
              <strong>
                {formatCalendarTime(selectedEvent.date)}
              </strong>
            </div>

            <div>
              <span>Resultado</span>
              <strong>
                {selectedEvent.match.result === 'victory'
                  ? 'Victoria'
                  : selectedEvent.match.result === 'defeat'
                  ? 'Derrota'
                  : selectedEvent.match.result === 'draw'
                  ? 'Empate'
                  : 'Sin resultado'}
              </strong>
            </div>
          </div>

          {selectedEvent.match.notes && (
            <div className="calendar-details-notes">
              <span>Observaciones</span>
              <p>{selectedEvent.match.notes}</p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
