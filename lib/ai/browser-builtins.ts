import { AISessionManager } from "./session-manager";
import {
  AIProviderError,
  AI_TASK_DEFINITIONS,
  type AICapability,
  type AICapabilityStatus,
  type AIExecutionRequest,
  type AIExecutionResult,
  type AIProvider,
  type AITask
} from "./types";

type RuntimeSession = {
  [method: string]: unknown;
  destroy?: () => void | Promise<void>;
  close?: () => void | Promise<void>;
};

type RuntimeConstructor = {
  availability?: (options?: Record<string, unknown>) => Promise<string> | string;
  create?: (options?: Record<string, unknown>) => Promise<RuntimeSession>;
};

type BrowserRuntime = Record<string, unknown>;

const API_BY_TASK: Record<AITask, string> = {
  translate: "Translator",
  "detect-language": "LanguageDetector",
  summarize: "Summarizer",
  prompt: "LanguageModel",
  write: "Writer",
  rewrite: "Rewriter",
  proofread: "Proofreader"
};

const METHOD_BY_TASK: Record<AITask, string> = {
  translate: "translate",
  "detect-language": "detect",
  summarize: "summarize",
  prompt: "prompt",
  write: "write",
  rewrite: "rewrite",
  proofread: "proofread"
};

function isConstructor(value: unknown): value is RuntimeConstructor {
  return typeof value === "function" || (typeof value === "object" && value !== null);
}

function stableOptionsKey(options: Record<string, unknown> = {}): string {
  return JSON.stringify(
    Object.fromEntries(Object.entries(options).sort(([left], [right]) => left.localeCompare(right)))
  );
}

function normalizeAvailability(value: string): AICapabilityStatus {
  switch (value.toLowerCase()) {
    case "available": return "available";
    case "downloadable": return "downloadable";
    case "downloading": return "downloading";
    case "unavailable": return "unavailable";
    default: return "unknown";
  }
}

/**
 * Adapter for Chrome's built-in on-device AI APIs.
 * This module is browser-only: it never sends prompts to an OPECLAX.AI server or a remote provider.
 */
export class BrowserBuiltInAIProvider implements AIProvider {
  readonly id = "chrome-built-in";
  readonly name = "Chrome Built-in AI";
  readonly tasks = Object.freeze(Object.keys(API_BY_TASK) as AITask[]);
  private readonly sessions: AISessionManager;
  private readonly runtime: BrowserRuntime;

  constructor(options: { runtime?: BrowserRuntime; sessions?: AISessionManager } = {}) {
    this.runtime = options.runtime ?? globalThis as unknown as BrowserRuntime;
    this.sessions = options.sessions ?? new AISessionManager();
  }

  get activeSessionCount(): number {
    return this.sessions.size;
  }

  async getCapability(task: AITask, options: Record<string, unknown> = {}): Promise<AICapability> {
    const apiName = API_BY_TASK[task];
    const candidate = this.runtime[apiName];
    const definition = AI_TASK_DEFINITIONS[task];

    if (!isConstructor(candidate)) {
      return {
        providerId: this.id,
        task,
        status: "unsupported",
        stability: definition.stability,
        supported: false,
        reason: `${apiName} is not exposed in this browser context.`
      };
    }

    const api = candidate as RuntimeConstructor;
    if (typeof api.availability !== "function") {
      return {
        providerId: this.id,
        task,
        status: "unknown",
        stability: definition.stability,
        supported: true,
        reason: "The API exists, but this browser does not expose an availability() check."
      };
    }

    try {
      const status = normalizeAvailability(await api.availability(options));
      return {
        providerId: this.id,
        task,
        status,
        stability: definition.stability,
        supported: status !== "unavailable",
        reason: status === "downloadable"
          ? "The on-device model may need to be downloaded before first use."
          : status === "unavailable"
            ? "The requested API configuration is not available on this device."
            : undefined
      };
    } catch {
      return {
        providerId: this.id,
        task,
        status: "unknown",
        stability: definition.stability,
        supported: true,
        reason: "The browser could not determine API availability."
      };
    }
  }

  async execute(request: AIExecutionRequest, signal?: AbortSignal): Promise<AIExecutionResult> {
    if (signal?.aborted) {
      throw new AIProviderError("The AI operation was cancelled.", {
        code: "ABORTED", providerId: this.id, task: request.task
      });
    }

    const input = request.input.trim();
    if (!input) {
      throw new AIProviderError("Input must not be empty.", {
        code: "EMPTY_INPUT", providerId: this.id, task: request.task
      });
    }
    if (input.length > 50_000) {
      throw new AIProviderError("Input exceeds the 50,000 character limit.", {
        code: "INPUT_TOO_LARGE", providerId: this.id, task: request.task
      });
    }

    const apiName = API_BY_TASK[request.task];
    const candidate = this.runtime[apiName];
    if (!isConstructor(candidate)) {
      throw new AIProviderError(`${apiName} is not supported in this browser.`, {
        code: "API_UNSUPPORTED", providerId: this.id, task: request.task
      });
    }

    const api = candidate as RuntimeConstructor;
    if (typeof api.create !== "function") {
      throw new AIProviderError(`${apiName}.create() is not available.`, {
        code: "CREATE_UNAVAILABLE", providerId: this.id, task: request.task
      });
    }

    const options = request.options ?? {};
    const sessionKey = `${request.task}:${stableOptionsKey(options)}`;
    try {
      const session = await this.sessions.getOrCreate(sessionKey, () => api.create!(options));
      if (signal?.aborted) {
        throw new AIProviderError("The AI operation was cancelled.", {
          code: "ABORTED", providerId: this.id, task: request.task
        });
      }

      const methodName = METHOD_BY_TASK[request.task];
      const method = session[methodName];
      if (typeof method !== "function") {
        throw new AIProviderError(`${apiName} session does not implement ${methodName}().`, {
          code: "METHOD_UNAVAILABLE", providerId: this.id, task: request.task
        });
      }

      const output = request.task === "detect-language"
        ? await (method as (text: string) => Promise<unknown>).call(session, input)
        : await (method as (text: string, options?: Record<string, unknown>) => Promise<unknown>)
          .call(session, input, options);

      if (signal?.aborted) {
        throw new AIProviderError("The AI operation was cancelled.", {
          code: "ABORTED", providerId: this.id, task: request.task
        });
      }

      return { providerId: this.id, task: request.task, output };
    } catch (error) {
      if (error instanceof AIProviderError) throw error;
      throw new AIProviderError("The browser AI operation failed.", {
        code: "EXECUTION_FAILED", providerId: this.id, task: request.task
      });
    }
  }

  disposeSessions(): Promise<void> {
    return this.sessions.disposeAll();
  }
}
