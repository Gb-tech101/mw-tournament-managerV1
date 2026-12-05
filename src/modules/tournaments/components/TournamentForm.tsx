
import { useState, type FormEvent } from 'react'

import './TournamentForm.css'

import {
  TOURNAMENT_FORMATS,
  TOURNAMENT_STATUSES
} from '../types/tournament.types'

import type {
  CreateTournamentInput
} from '../types/tournament.types'


type TournamentFormProps = {
  onSubmit: (data: CreateTournamentInput) => void
  onCancel: () => void
  initialData?: CreateTournamentInput
}

const emptyForm: CreateTournamentInput = {
  name: '',
  server: '',
  format: '1vs1',
  status: 'pending',
  discordUrl: '',
  notes: ''
}

export default function TournamentForm({
  onSubmit,
  onCancel,
  initialData
}: TournamentFormProps) {
  const [form, setForm] = useState<CreateTournamentInput>(
    () => initialData ?? { ...emptyForm }
  )

  const [error, setError] = useState('')

  const isEditing = initialData !== undefined

  function updateField<K extends keyof CreateTournamentInput>(
    field: K,
    value: CreateTournamentInput[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }))

    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const name = form.name.trim()
    const server = form.server.trim()
    const discordUrl = form.discordUrl.trim()

    if (!name) {
      setError('Debes ingresar el nombre del torneo.')
      return
    }

    if (!server) {
      setError('Debes ingresar el servidor o comunidad.')
      return
    }

    if (discordUrl) {
      try {
        const url = new URL(discordUrl)

        if (
          url.protocol !== 'https:' &&
          url.protocol !== 'http:'
        ) {
          throw new Error('Protocolo no permitido')
        }
      } catch {
        setError('Ingresa un enlace válido que comience con https://')
        return
      }
    }

    onSubmit({
      name,
      server,
      format: form.format,
      status: form.status,
      discordUrl,
      notes: form.notes.trim()
    })
  }

  return (
    <form className="tournament-form" onSubmit={handleSubmit}>
      <div className="tournament-form-header">
        <h2>
          {isEditing ? 'Editar torneo' : 'Nuevo torneo'}
        </h2>

        <p>
          Completa la información de la competición.
          Cada torneo pertenece a un único formato.
        </p>
      </div>

      {error && (
        <div className="tournament-form-error" role="alert">
          {error}
        </div>
      )}

      <div className="tournament-form-grid">
        <div className="tournament-form-field">
          <label htmlFor="tournament-name">
            Nombre del torneo *
          </label>

          <input
            id="tournament-name"
            type="text"
            value={form.name}
            onChange={(event) =>
              updateField('name', event.target.value)
            }
            placeholder="Ej. Onslaught Championship"
            maxLength={100}
            required
          />
        </div>

        <div className="tournament-form-field">
          <label htmlFor="tournament-server">
            Servidor / Comunidad *
          </label>

          <input
            id="tournament-server"
            type="text"
            value={form.server}
            onChange={(event) =>
              updateField('server', event.target.value)
            }
            placeholder="Ej. FanPlay"
            maxLength={100}
            required
          />
        </div>

        <div className="tournament-form-field">
          <label htmlFor="tournament-format">
            Formato de juego *
          </label>

          <select
            id="tournament-format"
            value={form.format}
            onChange={(event) =>
              updateField(
                'format',
                event.target.value as CreateTournamentInput['format']
              )
            }
          >
            {TOURNAMENT_FORMATS.map((format) => (
              <option key={format} value={format}>
                {format}
              </option>
            ))}
          </select>
        </div>

        <div className="tournament-form-field">
          <label htmlFor="tournament-status">
            Estado del torneo *
          </label>

          <select
            id="tournament-status"
            value={form.status}
            onChange={(event) =>
              updateField(
                'status',
                event.target.value as CreateTournamentInput['status']
              )
            }
          >
            {TOURNAMENT_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        <div className="tournament-form-field full-width">
          <label htmlFor="tournament-discord">
            Enlace de Discord (opcional)
          </label>

          <input
            id="tournament-discord"
            type="url"
            value={form.discordUrl}
            onChange={(event) =>
              updateField('discordUrl', event.target.value)
            }
            placeholder="https://discord.gg/..."
          />
        </div>

        <div className="tournament-form-field full-width">
          <label htmlFor="tournament-notes">
            Observaciones
          </label>

          <textarea
            id="tournament-notes"
            value={form.notes}
            onChange={(event) =>
              updateField('notes', event.target.value)
            }
            placeholder="Reglas, restricciones, información adicional..."
            rows={4}
            maxLength={2000}
          />
        </div>
      </div>

      <div className="tournament-form-actions">
        <button
          type="button"
          className="tournament-btn-secondary"
          onClick={onCancel}
        >
          Cancelar
        </button>

        <button
          type="submit"
          className="tournament-btn-primary"
        >
          {isEditing ? 'Guardar cambios' : 'Crear torneo'}
        </button>
      </div>
    </form>
  )
}
