
import type { Match } from '../types/match.types'

const STORAGE_KEY = 'mw-tournament-manager:matches:v1'

export const matchService = {
  // Obtener todos los partidos guardados
  getAll(): Match[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (!stored) {
        return []
      }

      const parsed: unknown = JSON.parse(stored)

      if (!Array.isArray(parsed)) {
        console.error(
          'Los datos de partidos no son una lista válida.'
        )
        return []
      }

      return parsed as Match[]
    } catch (error) {
      console.error(
        'Error al cargar los partidos:',
        error
      )
      return []
    }
  },

  // Guardar todos los partidos
  saveAll(matches: Match[]): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(matches)
      )

      return true
    } catch (error) {
      console.error(
        'Error al guardar los partidos:',
        error
      )
      return false
    }
  }
}
