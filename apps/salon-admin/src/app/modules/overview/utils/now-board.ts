import { BarberNowStatus, OverviewData, OverviewNext, OverviewSession } from '../model/overview.model';

export type BarberState = 'session' | 'free' | 'off';

export type BoardSession = OverviewSession & { overMinutes: number };
export type BoardNext = OverviewNext & { lateMinutes: number };

export interface BoardRow {
  /** The barber's. */
  id: number;
  name: string;
  state: BarberState;
  sessions: BoardSession[];
  upcoming: BoardNext[];
}

const minutesPast = (now: string, then: string | null): number =>
  then ? Math.max(0, Math.floor((Date.parse(now) - Date.parse(then)) / 60_000)) : 0;

/** Whoever can be started now comes first, then running sessions, then the rest. */
function rank({ sessions, upcoming }: BoardRow): number {
  if (sessions.length) return 1;
  if (upcoming.some((booking) => booking.canStart || booking.isLate)) return 0;
  return upcoming.length ? 2 : 3;
}

/** One row per barber. Those off with nothing booked fold into a list of names. */
export function nowBoard({ barbers, inSession, next, generatedAt }: OverviewData): { rows: BoardRow[]; off: string[] } {
  const known = new Map(barbers.items.map((barber) => [barber.barberId, { name: barber.fullName, status: barber.status }]));
  // A booking whose barber is not listed still gets a row, so nothing is hidden.
  for (const booking of [...inSession, ...next]) {
    if (!known.has(booking.barberId)) known.set(booking.barberId, { name: booking.barberName, status: BarberNowStatus.Available });
  }

  const all = [...known].map(([id, { name, status }]): BoardRow => {
    const sessions = inSession
      .filter((booking) => booking.barberId === id)
      .map((booking) => ({ ...booking, overMinutes: minutesPast(generatedAt, booking.expectedEndAt) }));
    const upcoming = next
      .filter((booking) => booking.barberId === id)
      .map((booking) => ({ ...booking, lateMinutes: booking.isLate ? minutesPast(generatedAt, booking.startAt) : 0 }));
    const state: BarberState = sessions.length ? 'session' : status === BarberNowStatus.Off ? 'off' : 'free';
    return { id, name, state, sessions, upcoming };
  });

  const idle = (row: BoardRow) => row.state === 'off' && !row.upcoming.length;
  return {
    rows: all.filter((row) => !idle(row)).sort((a, b) => rank(a) - rank(b)),
    off: all.filter(idle).map((row) => row.name),
  };
}
