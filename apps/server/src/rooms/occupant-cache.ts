export const OCCUPANTS_TTL_MS = 1_500;

interface Entry {
  people: Promise<string[]>;
  /** Unset while the query is in flight. */
  expiresAt?: number;
}

/**
 * Shares the SFU answer per room between the clients that poll presence. Only for display: whoever cuts,
 * kicks or closes a room talks to the SFU directly. The caller checks access before reading.
 */
export class OccupantCache {
  private readonly entries = new Map<string, Entry>();

  constructor(
    private readonly query: (room: string) => Promise<string[]>,
    private readonly ttlMs = OCCUPANTS_TTL_MS,
    // Monotonic, so a clock adjustment cannot freeze an answer.
    private readonly now: () => number = () => performance.now(),
  ) {}

  get size(): number {
    return this.entries.size;
  }

  read(room: string): Promise<string[]> {
    this.dropExpired();
    const known = this.entries.get(room);
    if (known) return known.people;
    const people = this.query(room);
    const entry: Entry = { people };
    this.entries.set(room, entry);
    people.then(
      () => {
        entry.expiresAt = this.now() + this.ttlMs;
      },
      () => this.entries.delete(room),
    );
    return people;
  }

  // Every read sweeps, so only rooms asked about within the last interval stay in memory.
  private dropExpired(): void {
    const now = this.now();
    for (const [room, entry] of this.entries) {
      if (entry.expiresAt !== undefined && now >= entry.expiresAt) this.entries.delete(room);
    }
  }
}
