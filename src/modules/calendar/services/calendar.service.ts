
/**
 * MW Tournament Manager V1
 * Módulo: Calendario
 *
 * Servicio para consultar los partidos
 * programados y organizarlos por fecha.
 */

import {
  matchService
} from '../../matches/services/match.service'

import type {
  Match
} from '../../matches/types/match.types'

import {
  tournamentService
} from '../../tournaments/services/tournament.service'

import type {
  Tournament
} from '../../tournaments/types/tournament.types'

import {
  getDateKey,
  parseMatchDate
} from '../utils/calendar.utils'

// Evento que aparecerá en el calendario
export interface CalendarEvent {
  id: string
  match: Match
  tournament: Tournament | null
  date: Date
  dateKey: string
}

// Información completa del calendario
export interface CalendarData {
  events: CalendarEvent[]
  eventsByDate: Record<string, CalendarEvent[]>
  totalScheduled: number
}

export const calendarService = {
  // Obtener los partidos con horario confirmado
  getCalendarData(): CalendarData {
    const matches = matchService.getAll()
    const tournaments = tournamentService.getAll()

    const events: CalendarEvent[] = matches
      .filter(match =>
        match.status === 'scheduled' &&
        match.scheduledAt !== null
      )
      .flatMap(match => {
        const date = parseMatchDate(match.scheduledAt)

        if (!date) {
          return []
        }

        const tournament = tournaments.find(
          item => item.id === match.tournamentId
        ) ?? null

        const event: CalendarEvent = {
          id: match.id,
          match,
          tournament,
          date,
          dateKey: getDateKey(date)
        }

        return [event]
      })
      .sort(
        (a, b) =>
          a.date.getTime() - b.date.getTime()
      )

    // Agrupar eventos por fecha
    const eventsByDate: Record<
      string,
      CalendarEvent[]
    > = {}

    events.forEach(event => {
      if (!eventsByDate[event.dateKey]) {
        eventsByDate[event.dateKey] = []
      }

      eventsByDate[event.dateKey].push(event)
    })

    return {
      events,
      eventsByDate,
      totalScheduled: events.length
    }
  },

  // Obtener los partidos de un día específico
  getEventsForDate(
    dateKey: string
  ): CalendarEvent[] {
    const data = this.getCalendarData()

    return data.eventsByDate[dateKey] ?? []
  },

  // Obtener los eventos de un mes
  getEventsForMonth(
    year: number,
    month: number
  ): CalendarEvent[] {
    const data = this.getCalendarData()

    return data.events.filter(event => {
      return (
        event.date.getFullYear() === year &&
        event.date.getMonth() === month
      )
    })
  }
}
