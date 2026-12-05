
/**
 * MW Tournament Manager V1
 * Módulo: Rivales
 *
 * Servicio de almacenamiento persistente
 * para equipos y jugadores contrincantes.
 */

import type {
  Opponent
} from '../types/opponent.types'

// Clave exclusiva del módulo Rivales
const STORAGE_KEY =
  'mw-tournament-manager:opponents:v1'

export const opponentService = {

  // Obtener todos los rivales registrados
  getAll(): Opponent[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (!stored) {
        return []
      }

      const parsed: unknown = JSON.parse(stored)

      // Comprobar que los datos sean una lista
      if (!Array.isArray(parsed)) {
        console.error(
          'Los datos de rivales no son una lista válida.'
        )

        return []
      }

      return parsed as Opponent[]

    } catch (error) {
      console.error(
        'Error al cargar los rivales:',
        error
      )

      return []
    }
  },

  // Guardar la lista completa de rivales
  saveAll(opponents: Opponent[]): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(opponents)
      )

      return true

    } catch (error) {
      console.error(
        'Error al guardar los rivales:',
        error
      )

      return false
    }
  }

}
