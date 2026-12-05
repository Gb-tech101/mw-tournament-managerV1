
import type {
  Tournament
} from '../types/tournament.types'

const STORAGE_KEY = 'mw-tournament-manager:tournaments:v1'

export const tournamentService = {
  getAll(): Tournament[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (!stored) {
        return []
      }

      const parsed: unknown = JSON.parse(stored)

      if (!Array.isArray(parsed)) {
        console.error('Los datos de torneos no son una lista válida.')
        return []
      }

      return parsed as Tournament[]
    } catch (error) {
      console.error('Error al cargar los torneos:', error)
      return []
    }
  },

  saveAll(tournaments: Tournament[]): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tournaments)
      )

      return true
    } catch (error) {
      console.error('Error al guardar los torneos:', error)
      return false
    }
  }
}
