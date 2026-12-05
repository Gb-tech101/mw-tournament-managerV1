
import {
  tournamentService
} from '../../tournaments/services/tournament.service'

import type {
  Tournament
} from '../../tournaments/types/tournament.types'

import {
  matchService
} from '../../matches/services/match.service'

import type {
  Match
} from '../../matches/types/match.types'

import type {
  TournamentFormat
} from '../../tournaments/types/tournament.types'


// Estadísticas de torneos
export interface DashboardStats {
  totalTournaments: number
  activeTournaments: number
  pendingTournaments: number
  finishedTournaments: number
}

// Estadísticas de partidos
export interface DashboardMatchStats {
  totalMatches: number
  waitingMatches: number
  schedulingMatches: number
  scheduledMatches: number
}

// Información que utiliza el Dashboard
export interface DashboardData {
  stats: DashboardStats
  recentTournaments: Tournament[]
  matchStats: DashboardMatchStats
  upcomingMatches: Match[]
  formatCounts: Record<TournamentFormat, number>
}


export const dashboardService = {
  getDashboardData(): DashboardData {
    const tournaments = tournamentService.getAll()
    const matches = matchService.getAll()

    // Estadísticas de torneos
    const stats: DashboardStats = {
      totalTournaments: tournaments.length,

      activeTournaments: tournaments.filter(
        tournament => tournament.status === 'active'
      ).length,

      pendingTournaments: tournaments.filter(
        tournament => tournament.status === 'pending'
      ).length,

      finishedTournaments: tournaments.filter(
        tournament => tournament.status === 'finished'
      ).length
    }

    // Últimos cinco torneos registrados
    const recentTournaments = [...tournaments]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5)

    // Estadísticas reales de partidos
    const matchStats: DashboardMatchStats = {
      totalMatches: matches.length,

      waitingMatches: matches.filter(
        match => match.status === 'waiting'
      ).length,

      schedulingMatches: matches.filter(
        match => match.status === 'scheduling'
      ).length,

      scheduledMatches: matches.filter(
        match => match.status === 'scheduled'
      ).length
    }

    // Próximos enfrentamientos con horario confirmado
    const now = Date.now()

    const upcomingMatches = matches
      .filter(match => {
        if (
          match.status !== 'scheduled' ||
          !match.scheduledAt ||
          match.result !== 'pending'
        ) {
          return false
        }

        const scheduledTime =
          new Date(match.scheduledAt).getTime()

        return (
          Number.isFinite(scheduledTime) &&
          scheduledTime >= now
        )
      })
      .sort(
        (a, b) =>
          new Date(a.scheduledAt!).getTime() -
          new Date(b.scheduledAt!).getTime()
      )
      .slice(0, 5)
    
    
    // Cantidad real de partidos por formato
    const formatCounts: Record<TournamentFormat, number> = {
      '1vs1': 0,
      '2vs2': 0,
      '3vs3': 0,
      '4vs4': 0,
      '5vs5': 0
    }

    matches.forEach(match => {
      if (
        Object.prototype.hasOwnProperty.call(
          formatCounts,
          match.format
        )
      ) {
        formatCounts[match.format] += 1
      }
    })

    return {
      stats,
      recentTournaments,
      matchStats,
      upcomingMatches,
      formatCounts
    }
  }
}
