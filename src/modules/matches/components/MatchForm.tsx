
import { useState, type FormEvent } from 'react'

import type {
  Tournament
} from '../../tournaments/types/tournament.types'

import type {
  Opponent
} from '../../opponents/types/opponent.types'

import {
  MATCH_STATUSES,
  MATCH_RESULTS
} from '../types/match.types'

import type {
  CreateMatchInput,
  MatchStatus
} from '../types/match.types'

import './MatchForm.css'

type MatchFormProps = {
  tournaments: Tournament[]
  opponents?: Opponent[]
  onSubmit: (data: CreateMatchInput) => void
  onCancel: () => void
  initialData?: CreateMatchInput
}

export default function MatchForm({
  tournaments,
  opponents = [],
  onSubmit,
  onCancel,
  initialData
}: MatchFormProps) {

  const [form, setForm] = useState<CreateMatchInput>(
    () => ({
      tournamentId: initialData?.tournamentId ?? '',
      format: initialData?.format ?? '1vs1',
      myTeam: initialData?.myTeam ?? '',
      opponent: initialData?.opponent ?? '',
      opponentId: initialData?.opponentId ?? null,
      status: initialData?.status ?? 'waiting',
      scheduledAt: initialData?.scheduledAt ?? null,
      result: initialData?.result ?? 'pending',
      notes: initialData?.notes ?? ''
    })
  )

  const [error, setError] = useState('')

  const isEditing = initialData !== undefined

  const selectedTournament = tournaments.find(
    tournament => tournament.id === form.tournamentId
  )

  const selectedOpponent = opponents.find(
    opponent => opponent.id === form.opponentId
  )

  function updateField<K extends keyof CreateMatchInput>(
    field: K,
    value: CreateMatchInput[K]
  ) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))

    setError('')
  }

  function handleTournamentChange(tournamentId: string) {
    const tournament = tournaments.find(
      item => item.id === tournamentId
    )

    setForm(previous => ({
      ...previous,
      tournamentId,
      format: tournament?.format ?? '1vs1'
    }))

    setError('')
  }

  function handleStatusChange(status: MatchStatus) {
    setForm(previous => ({
      ...previous,
      status,
      scheduledAt:
        status === 'scheduled'
          ? previous.scheduledAt
          : null
    }))

    setError('')
  }

  // Seleccionar un rival previamente registrado
  function handleOpponentChange(opponentId: string) {
    if (!opponentId) {
      setForm(previous => ({
        ...previous,
        opponentId: null,
        opponent: ''
      }))

      setError('')
      return
    }

    const opponent = opponents.find(
      item => item.id === opponentId
    )

    if (!opponent) {
      setError('El rival seleccionado no existe.')
      return
    }

    setForm(previous => ({
      ...previous,
      opponentId: opponent.id,
      opponent: opponent.name
    }))

    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const tournament = tournaments.find(
      item => item.id === form.tournamentId
    )

    if (!tournament) {
      setError('Debes seleccionar un torneo válido.')
      return
    }

    if (!form.myTeam.trim()) {
      setError('Ingresa tu jugador o equipo.')
      return
    }

    if (!form.opponent.trim()) {
      setError('Ingresa el jugador o equipo rival.')
      return
    }

    if (
      form.status === 'scheduled' &&
      !form.scheduledAt
    ) {
      setError(
        'Debes indicar fecha y hora para un partido con horario acordado.'
      )
      return
    }

    if (
      form.scheduledAt &&
      Number.isNaN(Date.parse(form.scheduledAt))
    ) {
      setError('La fecha y hora ingresadas no son válidas.')
      return
    }

    onSubmit({
      tournamentId: tournament.id,
      format: tournament.format,
      myTeam: form.myTeam.trim(),
      opponent: selectedOpponent
        ? selectedOpponent.name
        : form.opponent.trim(),
      opponentId: selectedOpponent?.id ?? null,
      status: form.status,
      scheduledAt:
        form.status === 'scheduled'
          ? form.scheduledAt
          : null,
      result: form.result,
      notes: form.notes.trim()
    })
  }

  return (
    <form
      className="match-form"
      onSubmit={handleSubmit}
    >
      <div className="match-form-header">
        <h2>
          {isEditing ? 'Editar partido' : 'Nuevo partido'}
        </h2>

        <p>
          Registra el enfrentamiento y coordina
          su horario de Modern Warships.
        </p>
      </div>

      {error && (
        <div
          className="match-form-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="match-form-grid">

        {/* TORNEO */}
        <div className="match-form-field full-width">
          <label htmlFor="match-tournament">
            Torneo *
          </label>

          <select
            id="match-tournament"
            value={form.tournamentId}
            onChange={event =>
              handleTournamentChange(event.target.value)
            }
            required
          >
            <option value="">
              Seleccionar torneo
            </option>

            {tournaments.map(tournament => (
              <option
                key={tournament.id}
                value={tournament.id}
              >
                {tournament.name} — {tournament.format}
              </option>
            ))}
          </select>
        </div>

        {/* FORMATO */}
        <div className="match-form-field">
          <label htmlFor="match-format">
            Formato del partido
          </label>

          <input
            id="match-format"
            type="text"
            value={selectedTournament?.format ?? ''}
            placeholder="Selecciona un torneo"
            readOnly
          />
        </div>

        {/* ESTADO */}
        <div className="match-form-field">
          <label htmlFor="match-status">
            Estado de coordinación *
          </label>

          <select
            id="match-status"
            value={form.status}
            onChange={event =>
              handleStatusChange(
                event.target.value as MatchStatus
              )
            }
          >
            {MATCH_STATUSES.map(status => (
              <option
                key={status.value}
                value={status.value}
              >
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* MI EQUIPO */}
        <div className="match-form-field full-width">
          <label htmlFor="match-my-team">
            Mi jugador / equipo *
          </label>

          <input
            id="match-my-team"
            type="text"
            value={form.myTeam}
            onChange={event =>
              updateField('myTeam', event.target.value)
            }
            placeholder="Ej. Equipo Alpha"
            maxLength={100}
            required
          />
        </div>

        {/* SELECTOR DE RIVALES */}
        <div className="match-form-field full-width">
          <label htmlFor="match-opponent-select">
            Seleccionar rival registrado
          </label>

          <select
            id="match-opponent-select"
            value={selectedOpponent?.id ?? ''}
            onChange={event =>
              handleOpponentChange(event.target.value)
            }
          >
            <option value="">
              Escribir rival manualmente
            </option>

            {opponents.map(opponent => (
              <option
                key={opponent.id}
                value={opponent.id}
              >
                {opponent.name}
                {opponent.clanTag
                  ? ` [${opponent.clanTag}]`
                  : ''}
              </option>
            ))}
          </select>
        </div>

        {/* NOMBRE DEL RIVAL */}
        <div className="match-form-field full-width">
          <label htmlFor="match-opponent">
            Jugador / equipo rival *
          </label>

          <input
            id="match-opponent"
            type="text"
            value={form.opponent}
            onChange={event =>
              updateField('opponent', event.target.value)
            }
            placeholder="Ej. Equipo Bravo"
            maxLength={100}
            readOnly={Boolean(selectedOpponent)}
            required
          />
        </div>

        {/* INFORMACIÓN DEL RIVAL */}
        {selectedOpponent && (
          <div className="match-form-field full-width">
            <div className="match-opponent-info">
              <strong>Rival vinculado</strong>

              <span>
                Nombre: {selectedOpponent.name}
              </span>

              <span>
                Clan: {selectedOpponent.clanTag || 'Sin clan'}
              </span>

              <span>
                Servidor: {selectedOpponent.server || 'No especificado'}
              </span>

              <span>
                Discord: {selectedOpponent.discord || 'No registrado'}
              </span>
            </div>
          </div>
        )}

        {/* FECHA Y HORA */}
        {form.status === 'scheduled' && (
          <div className="match-form-field full-width">
            <label htmlFor="match-scheduled-at">
              Fecha y hora acordadas *
            </label>

            <input
              id="match-scheduled-at"
              type="datetime-local"
              value={form.scheduledAt ?? ''}
              onChange={event =>
                updateField(
                  'scheduledAt',
                  event.target.value || null
                )
              }
              required
            />
          </div>
        )}

        {/* RESULTADO */}
        <div className="match-form-field full-width">
          <label htmlFor="match-result">
            Resultado del enfrentamiento
          </label>

          <select
            id="match-result"
            value={form.result}
            onChange={event =>
              updateField(
                'result',
                event.target.value as CreateMatchInput['result']
              )
            }
          >
            {MATCH_RESULTS.map(result => (
              <option
                key={result.value}
                value={result.value}
              >
                {result.label}
              </option>
            ))}
          </select>
        </div>

        {/* OBSERVACIONES */}
        <div className="match-form-field full-width">
          <label htmlFor="match-notes">
            Observaciones
          </label>

          <textarea
            id="match-notes"
            value={form.notes}
            onChange={event =>
              updateField('notes', event.target.value)
            }
            placeholder="Reglas, coordinación, restricciones..."
            rows={4}
            maxLength={2000}
          />
        </div>
      </div>

      {/* ACCIONES */}
      <div className="match-form-actions">
        <button
          type="button"
          className="match-btn-secondary"
          onClick={onCancel}
        >
          Cancelar
        </button>

        <button
          type="submit"
          className="match-btn-primary"
        >
          {isEditing
            ? 'Guardar cambios'
            : 'Crear partido'}
        </button>
      </div>
    </form>
  )
}
