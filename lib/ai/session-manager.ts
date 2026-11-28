type ManagedSession = {
  destroy?: () => void | Promise<void>;
  close?: () => void | Promise<void>;
};

export class AISessionManager {
  private readonly sessions = new Map<string, ManagedSession>();

  async getOrCreate<T extends ManagedSession>(key: string, factory: () => Promise<T>): Promise<T> {
    const current = this.sessions.get(key);
    if (current) return current as T;

    const created = await factory();
    this.sessions.set(key, created);
    return created;
  }

  async dispose(key: string): Promise<void> {
    const session = this.sessions.get(key);
    if (!session) return;
    this.sessions.delete(key);
    if (session.destroy) await session.destroy();
    else if (session.close) await session.close();
  }

  async disposeAll(): Promise<void> {
    const keys = [...this.sessions.keys()];
    await Promise.all(keys.map((key) => this.dispose(key)));
  }

  get size(): number {
    return this.sessions.size;
  }
}
