
import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  OPPONENT_STATUSES
} from '../types/opponent.types'

import type {
  CreateOpponentInput,
  OpponentStatus
} from '../types/opponent.types'

import './OpponentForm.css'

interface OpponentFormProps {
  onSubmit: (data: CreateOpponentInput) => void
  onCancel: () => void
  initialData?: CreateOpponentInput
}

export default function OpponentForm({
  onSubmit,
  onCancel,
  initialData
}: OpponentFormProps) {
  const [name, setName] = useState(
    initialData?.name ?? ''
  )

  const [clanTag, setClanTag] = useState(
    initialData?.clanTag ?? ''
  )

  const [server, setServer] = useState(
    initialData?.server ?? ''
  )

  const [discord, setDiscord] = useState(
    initialData?.discord ?? ''
  )

  const [status, setStatus] =
    useState<OpponentStatus>(
      initialData?.status ?? 'active'
    )

  const [notes, setNotes] = useState(
    initialData?.notes ?? ''
  )

  const [error, setError] = useState('')

  const isEditing = Boolean(initialData)

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    setError('')

    const cleanName = name.trim()

    if (!cleanName) {
      setError(
        'Debes ingresar el nombre del equipo o jugador.'
      )
      return
    }

    if (cleanName.length < 2) {
      setError(
        'El nombre debe tener al menos 2 caracteres.'
      )
      return
    }

    const data: CreateOpponentInput = {
      name: cleanName,
      clanTag: clanTag.trim(),
      server: server.trim(),
      discord: discord.trim(),
      status,
      notes: notes.trim()
    }

    onSubmit(data)
  }

  return (
    <section className="opponent-form-panel">
      <div className="opponent-form-heading">
        <div>
          <span className="eyebrow">
            GESTIÓN DE RIVALES
          </span>

          <h3>
            {isEditing
              ? 'Editar rival'
              : 'Registrar nuevo rival'}
          </h3>

          <p>
            Completa la información del equipo
            o jugador contrincante.
          </p>
        </div>
      </div>

      <form
        className="opponent-form"
        onSubmit={handleSubmit}
      >
        {error && (
          <div
            className="opponent-form-error"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="opponent-form-field">
          <label htmlFor="opponent-name">
            Nombre del equipo o jugador *
          </label>

          <input
            id="opponent-name"
            type="text"
            value={name}
            onChange={event =>
              setName(event.target.value)
            }
            placeholder="Ej. Team Alpha"
            maxLength={100}
            required
          />
        </div>

        <div className="opponent-form-grid">
          <div className="opponent-form-field">
            <label htmlFor="opponent-clan">
              Etiqueta del clan
            </label>

            <input
              id="opponent-clan"
              type="text"
              value={clanTag}
              onChange={event =>
                setClanTag(event.target.value)
              }
              placeholder="Ej. ALP"
              maxLength={30}
            />
          </div>

          <div className="opponent-form-field">
            <label htmlFor="opponent-server">
              Servidor
            </label>

            <input
              id="opponent-server"
              type="text"
              value={server}
              onChange={event =>
                setServer(event.target.value)
              }
              placeholder="Ej. Europa"
              maxLength={100}
            />
          </div>
        </div>

        <div className="opponent-form-field">
          <label htmlFor="opponent-discord">
            Usuario o contacto de Discord
          </label>

          <input
            id="opponent-discord"
            type="text"
            value={discord}
            onChange={event =>
              setDiscord(event.target.value)
            }
            placeholder="Ej. alpha_team"
            maxLength={150}
          />
        </div>

        <div className="opponent-form-field">
          <label htmlFor="opponent-status">
            Estado del rival
          </label>

          <select
            id="opponent-status"
            value={status}
            onChange={event =>
              setStatus(
                event.target.value as OpponentStatus
              )
            }
          >
            {OPPONENT_STATUSES.map(option => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="opponent-form-field">
          <label htmlFor="opponent-notes">
            Observaciones
          </label>

          <textarea
            id="opponent-notes"
            value={notes}
            onChange={event =>
              setNotes(event.target.value)
            }
            placeholder="Información adicional sobre el rival..."
            rows={4}
            maxLength={2000}
          />
        </div>

        <div className="opponent-form-actions">
          <button
            type="button"
            className="opponent-form-cancel"
            onClick={onCancel}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="opponent-form-submit"
          >
            {isEditing
              ? 'Guardar cambios'
              : 'Registrar rival'}
          </button>
        </div>
      </form>
    </section>
  )
}
