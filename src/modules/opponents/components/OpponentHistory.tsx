
import { useMemo, useState } from 'react'

import type { Match } from '../../matches/types/match.types'
import type { Tournament } from '../../tournaments/types/tournament.types'
import type { Opponent } from '../types/opponent.types'

import {
  getOpponentMatchHistory
} from '../services/opponentStats.service'

import './OpponentHistory.css'

interface OpponentHistoryProps {
  opponent: Opponent
  matches: Match[]
  tournaments: Tournament[]
  onClose: () => void
}

const RESULT_LABELS = {
  pending: 'Pendiente',
  victory: 'Victoria',
  defeat: 'Derrota',
  draw: 'Empate'
} as const

export default function OpponentHistory({
  opponent,
  matches,
  tournaments,
  onClose
}: OpponentHistoryProps) {

  // ==========================================
  // ESTADOS DE LOS FILTROS
  // ==========================================

  const [tournamentFilter, setTournamentFilter] = useState('all')
  const [resultFilter, setResultFilter] = useState('all')
  const [formatFilter, setFormatFilter] = useState('all')

  // ==========================================
  // HISTORIAL COMPLETO DEL RIVAL
  // ==========================================

  const history = useMemo(() => {
    return getOpponentMatchHistory(
      opponent.id,
      matches
    )
  }, [opponent.id, matches])

  // ==========================================
  // FILTRAR HISTORIAL
  // ==========================================

  const filteredHistory = useMemo(() => {
    return history.filter(match => {

      const matchesTournament =
        tournamentFilter === 'all' ||
        match.tournamentId === tournamentFilter

      const matchesResult =
        resultFilter === 'all' ||
        match.result === resultFilter

      const matchesFormat =
        formatFilter === 'all' ||
        match.format === formatFilter

      return (
        matchesTournament &&
        matchesResult &&
        matchesFormat
      )
    })
  }, [
    history,
    tournamentFilter,
    resultFilter,
    formatFilter
  ])

  // ==========================================
  // FORMATOS DISPONIBLES
  // ==========================================

  const availableFormats = useMemo(() => {
    return Array.from(
      new Set(history.map(match => match.format))
    ).sort()
  }, [history])

  // ==========================================
  // OBTENER NOMBRE DEL TORNEO
  // ==========================================

  function getTournamentName(tournamentId: string) {
    return tournaments.find(
      tournament => tournament.id === tournamentId
    )?.name ?? 'Torneo no disponible'
  }

  // ==========================================
  // FORMATEAR FECHAS
  // ==========================================

  function formatDate(value: string | null) {
    if (!value) {
      return 'Sin fecha acordada'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return 'Fecha no válida'
    }

    return date.toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // ==========================================
  // LIMPIAR FILTROS
  // ==========================================

  function handleResetFilters() {
    setTournamentFilter('all')
    setResultFilter('all')
    setFormatFilter('all')
  }

  // ==========================================
  // INTERFAZ VISUAL
  // ==========================================

  return (
    <section className="opponent-history">

      {/* ENCABEZADO */}

      <div className="opponent-history-header">
        <div>
          <h3>Historial de enfrentamientos</h3>
          <p>{opponent.name}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="opponent-history-close"
        >
          Cerrar
        </button>
      </div>

      {/* TOTAL DE PARTIDOS */}

      <div className="opponent-history-count">
        Total de partidos: {history.length}
      </div>

      {/* =====================================
          FILTROS DEL HISTORIAL
          ===================================== */}

      <div className="opponent-history-filters">

        {/* FILTRO POR TORNEO */}

        <div>
          <label htmlFor="history-tournament">
            Torneo
          </label>

          <select
            id="history-tournament"
            value={tournamentFilter}
            onChange={event =>
              setTournamentFilter(event.target.value)
            }
          >
            <option value="all">
              Todos los torneos
            </option>

            {tournaments.map(tournament => (
              <option
                key={tournament.id}
                value={tournament.id}
              >
                {tournament.name}
              </option>
            ))}
          </select>
        </div>

        {/* FILTRO POR RESULTADO */}

        <div>
          <label htmlFor="history-result">
            Resultado
          </label>

          <select
            id="history-result"
            value={resultFilter}
            onChange={event =>
              setResultFilter(event.target.value)
            }
          >
            <option value="all">
              Todos los resultados
            </option>

            <option value="victory">
              Victoria
            </option>

            <option value="defeat">
              Derrota
            </option>

            <option value="draw">
              Empate
            </option>

            <option value="pending">
              Pendiente
            </option>
          </select>
        </div>

        {/* FILTRO POR FORMATO */}

        <div>
          <label htmlFor="history-format">
            Formato
          </label>

          <select
            id="history-format"
            value={formatFilter}
            onChange={event =>
              setFormatFilter(event.target.value)
            }
          >
            <option value="all">
              Todos los formatos
            </option>

            {availableFormats.map(format => (
              <option
                key={format}
                value={format}
              >
                {format}
              </option>
            ))}
          </select>
        </div>

        {/* BOTÓN LIMPIAR FILTROS */}

        <button
          type="button"
          className="opponent-history-reset"
          onClick={handleResetFilters}
        >
          Limpiar filtros
        </button>

      </div>

      {/* CONTADOR DE RESULTADOS FILTRADOS */}

      <div className="opponent-history-count">
        Mostrando {filteredHistory.length} de {history.length} partidos
      </div>

      {/* =====================================
          LISTA DE ENFRENTAMIENTOS
          ===================================== */}

      {filteredHistory.length === 0 ? (

        <div className="opponent-history-empty">
          {history.length === 0
            ? 'Este rival todavía no tiene enfrentamientos vinculados.'
            : 'No se encontraron partidos con los filtros seleccionados.'}
        </div>

      ) : (

        <div className="opponent-history-list">

          {filteredHistory.map(match => (

            <article
              key={match.id}
              className="opponent-history-item"
            >

              {/* EQUIPOS Y RESULTADO */}

              <div className="opponent-history-item-top">

                <strong>
                  {match.myTeam} vs {match.opponent}
                </strong>

                <span
                  className={
                    `opponent-history-result result-${match.result}`
                  }
                >
                  {RESULT_LABELS[match.result]}
                </span>

              </div>

              {/* INFORMACIÓN DEL PARTIDO */}

              <div className="opponent-history-details">

                <span>
                  Torneo: {getTournamentName(match.tournamentId)}
                </span>

                <span>
                  Formato: {match.format}
                </span>

                <span>
                  Fecha acordada: {formatDate(match.scheduledAt)}
                </span>

              </div>

              {/* OBSERVACIONES */}

              {match.notes && (
                <p className="opponent-history-notes">
                  {match.notes}
                </p>
              )}

            </article>

          ))}

        </div>

      )}

    </section>
  )
}
