/**
 * Estrategia de emparejamiento para formato ROUND_ROBIN (método del círculo).
 * Recibe los participantes del torneo y devuelve las fechas (jornadas) con sus
 * partidos, sin persistir nada.
 *
 * - N par   -> N-1 fechas, N/2 partidos por fecha.
 * - N impar -> N fechas, (N-1)/2 partidos por fecha y un participante descansa (bye).
 * - doubleRound -> replica la ida invirtiendo local/visitante (ida y vuelta).
 *
 * @param {Array} participants Participantes (equipos o individuales): objetos con participantId (o teamId legacy) / displayNameSnapshot / logoURL
 * @param {Object} options
 * @param {boolean} [options.doubleRound=false]
 * @returns {Array<{roundNumber:number, roundName:string, type:string, status:string, matches:Array<{home:object|null, away:object|null}>}>}
 */
// el = {} evita error si no se pasa options, y permite desestructurar doubleRound con default false
const getParticipantId = (p) => p?.participantId ?? p?.teamId;

export function roundRobinPairing(participants, { doubleRound = false } = {}) {
  const list = [...participants];

  if (list.length < 2) return [];

  // Con cantidad impar de participantes se agrega un "bye" (null) para trabajar con lista par.
  if (list.length % 2 !== 0) list.push(null);

  const total = list.length;
  const rounds = [];

  // Algoritmo del círculo (Circle Method):
  // En cada ronda empareja los extremos de la lista:
  //   1° vs último, 2° vs anteúltimo, 3° vs ante-anteúltimo, etc.
  // Al terminar la ronda, el 1° queda fijo en list[0] y todos los demás
  // rotan una posición hacia adelante (el último pasa al 2° lugar).
  for (let r = 0; r < total - 1; r++) {
    const matches = [];
    for (let i = 0; i < total / 2; i++) {
      const home = list[i];
      const away = list[total - 1 - i];
      // Un partido contra el bye (null) no existe: el participante queda libre esa fecha.
      if (home && away) matches.push({ home, away });
    }
    rounds.push(matches);
    // Rotación del círculo: saca el último elemento y lo inserta en la posición 1.
    list.splice(1, 0, list.pop());
  }

  // Convierte cada arreglo de partidos en un objeto "jornada" con metadatos.
  const fixture = rounds.map((matches, index) => ({
    roundNumber: index + 1,
    roundName: `Jornada ${index + 1}`,
    type: 'ROUND_ROBIN',
    status: 'SCHEDULED',
    matches,
  }));

  // Vuelta (ida y vuelta): replica cada jornada de la ida, suma la cantidad de
  // fechas al número de jornada e invierte local/visitante en cada partido.
  if (doubleRound) {
    const returnLeg = fixture.map((round) => ({
      ...round,
      roundNumber: round.roundNumber + fixture.length,
      roundName: `Jornada ${round.roundNumber + fixture.length}`,
      matches: round.matches.map((m) => ({ home: m.away, away: m.home })),
    }));
    fixture.push(...returnLeg);
  }

  return fixture;
}

// Punto de entrada para fixtureService: recibe las opciones genéricas ({ rounds })
// y las adapta a lo que espera roundRobinPairing ({ doubleRound }).
export function roundRobinPairer(participants, { rounds = 'single' } = {}) {
  return roundRobinPairing(participants, { doubleRound: rounds === 'double' });
}

export default roundRobinPairer;
