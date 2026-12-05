
/**
 * MW Tournament Manager V1
 * Módulo: Rivales
 *
 * Tipos y estructuras para gestionar
 * equipos contrincantes.
 */

// Estado del rival
export type OpponentStatus =
  | 'active'
  | 'inactive'

// Información de un rival
export interface Opponent {
  id: string

  // Nombre del equipo o jugador rival
  name: string

  // Etiqueta o abreviatura del clan
  clanTag: string

  // Servidor donde participa
  server: string

  // Contacto o usuario de Discord
  discord: string

  // Estado del registro
  status: OpponentStatus

  // Observaciones adicionales
  notes: string

  // Fechas de control
  createdAt: string
  updatedAt: string
}

// Datos necesarios para crear un rival
export type CreateOpponentInput = Pick<
  Opponent,
  | 'name'
  | 'clanTag'
  | 'server'
  | 'discord'
  | 'status'
  | 'notes'
>

// Datos permitidos para actualizarlo
export type UpdateOpponentInput =
  Partial<CreateOpponentInput>

// Opciones de estado
export const OPPONENT_STATUSES: {
  value: OpponentStatus
  label: string
}[] = [
  {
    value: 'active',
    label: 'Activo'
  },
  {
    value: 'inactive',
    label: 'Inactivo'
  }
]
