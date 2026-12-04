type ManagedSession = {
  destroy?: () => void | Promise<void>;
  close?: () => void | Promise<void>;
};

export class AISessionManager {
  private readonly sessions = new Map<string, ManagedSession>();
  private readonly pending = new Map<string, Promise<ManagedSession>>();

  async getOrCreate<T extends ManagedSession>(key: string, factory: () => Promise<T>): Promise<T> {
    const current = this.sessions.get(key);
    if (current) return current as T;

    const inFlight = this.pending.get(key);
    if (inFlight) return inFlight as Promise<T>;

    const creation = factory().then((created) => {
      this.sessions.set(key, created);
      return created;
    }).finally(() => {
      this.pending.delete(key);
    });
    this.pending.set(key, creation);
    return creation as Promise<T>;
  }

  async dispose(key: string): Promise<void> {
    const inFlight = this.pending.get(key);
    if (inFlight) {
      try { await inFlight; }
      catch { return; }
    }

    const session = this.sessions.get(key);
    if (!session) return;
    this.sessions.delete(key);
    if (session.destroy) await session.destroy();
    else if (session.close) await session.close();
  }

  async disposeAll(): Promise<void> {
    await Promise.all([...this.pending.values()].map((creation) => creation.catch(() => undefined)));
    const keys = [...this.sessions.keys()];
    await Promise.all(keys.map((key) => this.dispose(key)));
  }

  get size(): number {
    return this.sessions.size;
  }
}
