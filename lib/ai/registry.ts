import type { AIProvider, AITask } from "./types";
import { AIProviderError } from "./types";

export class AIProviderRegistry {
  private readonly providers = new Map<string, AIProvider>();

  register(provider: AIProvider): this {
    if (!provider.id.trim()) throw new Error("AI provider id must not be empty.");
    if (this.providers.has(provider.id)) {
      throw new Error(`AI provider "${provider.id}" is already registered.`);
    }
    this.providers.set(provider.id, provider);
    return this;
  }

  unregister(providerId: string): boolean {
    return this.providers.delete(providerId);
  }

  get(providerId: string): AIProvider | undefined {
    return this.providers.get(providerId);
  }

  list(): AIProvider[] {
    return [...this.providers.values()];
  }

  providersFor(task: AITask): AIProvider[] {
    return this.list().filter((provider) => provider.tasks.includes(task));
  }

  async resolve(task: AITask, preferredProviderId?: string): Promise<AIProvider> {
    const candidates = preferredProviderId
      ? [this.providers.get(preferredProviderId)].filter((item): item is AIProvider => Boolean(item))
      : this.providersFor(task);

    for (const provider of candidates) {
      if (!provider.tasks.includes(task)) continue;
      const capability = await provider.getCapability(task);
      // Unknown/downloadable states are not proof of readiness. AIEngine owns
      // the explicit opt-in policy for model downloads.
      if (capability.status === "available") return provider;
    }

    throw new AIProviderError(
      preferredProviderId
        ? `Provider "${preferredProviderId}" cannot currently run task "${task}".`
        : `No registered provider can currently run task "${task}".`,
      { code: "NO_PROVIDER_AVAILABLE", providerId: preferredProviderId ?? "registry", task }
    );
  }
}
