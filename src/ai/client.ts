// Anthropic-Client im Browser mit dem eigenen Key des Nutzers. Nur per dynamic import() laden (CLAUDE.md §8).
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { BetaContentBlockParam } from '@anthropic-ai/sdk/resources/beta/messages/messages';
import type * as z from 'zod/v4';
import { DEFAULT_AI_MODEL } from '../core/constants';
import { getApiKey } from '../data/secrets';

export type AiErrorCode = 'aborted' | 'no_key' | 'auth' | 'rate_limit' | 'network' | 'refusal' | 'max_tokens' | 'invalid' | 'overloaded' | 'unknown';

export class AiError extends Error {
  constructor(message: string, readonly code: AiErrorCode) {
    super(message);
    this.name = 'AiError';
  }
}

let cached: { key: string; client: Anthropic } | null = null;

function getClient(): Anthropic {
  const key = getApiKey();
  if (!key) throw new AiError('Kein API-Key hinterlegt (Profil → Daten & KI).', 'no_key');
  if (cached?.key !== key) {
    // Browser-Zugriff ist hier vertretbar: persönlicher Key, eigenes Gerät, kein Server dazwischen.
    cached = { key, client: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 90_000 }) };
  }
  return cached.client;
}

/** Server-seitige Ausweichmodelle bei Ablehnungen gibt es für Opus und Sonnet, nicht für Haiku. */
const supportsFallbacks = (model: string) => !model.startsWith('claude-haiku');

function mapError(e: unknown): AiError {
  if (e instanceof AiError) return e;
  if (e instanceof Anthropic.APIUserAbortError) return new AiError('Abgebrochen.', 'aborted');
  if (e instanceof Anthropic.AuthenticationError) return new AiError('Der API-Key wurde abgelehnt. Bitte unter Profil → Daten & KI prüfen.', 'auth');
  if (e instanceof Anthropic.PermissionDeniedError) return new AiError('Der API-Key hat keinen Zugriff auf dieses Modell.', 'auth');
  if (e instanceof Anthropic.RateLimitError) return new AiError('Zu viele Anfragen – bitte einen Moment warten.', 'rate_limit');
  if (e instanceof Anthropic.APIConnectionError) return new AiError('Keine Verbindung zur KI. Bist du online?', 'network');
  if (e instanceof Anthropic.APIError) {
    if (e.status === 529 || (e.status ?? 0) >= 500) return new AiError('Die KI ist gerade überlastet. Bitte später erneut versuchen.', 'overloaded');
    return new AiError(`KI-Anfrage fehlgeschlagen (${e.status ?? '?'}).`, 'unknown');
  }
  if (e instanceof Error && /zod|parse|JSON/i.test(e.message)) return new AiError('Die KI-Antwort hatte ein unerwartetes Format.', 'invalid');
  return new AiError('Unerwarteter Fehler bei der KI-Anfrage.', 'unknown');
}

export interface StructuredRequest<S extends z.ZodType> {
  model?: string;
  system: string;
  content: string | BetaContentBlockParam[];
  schema: S;
  effort: 'low' | 'medium';
  maxTokens?: number;
  signal?: AbortSignal;
}

/** Eine Anfrage mit Structured Output; prüft stop_reason, bevor parsed_output gelesen wird. */
export async function structured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  const client = getClient();
  const model = req.model || DEFAULT_AI_MODEL;
  try {
    const res = await client.beta.messages.parse(
      {
        model,
        max_tokens: req.maxTokens ?? 16000,
        system: req.system,
        messages: [{ role: 'user', content: req.content }],
        output_config: { effort: req.effort, format: betaZodOutputFormat(req.schema) },
        ...(supportsFallbacks(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      },
      { signal: req.signal },
    );
    if (res.stop_reason === 'refusal') throw new AiError('Die KI hat diese Anfrage abgelehnt. Bitte anders formulieren.', 'refusal');
    if (res.stop_reason === 'max_tokens') throw new AiError('Die KI-Antwort wurde abgeschnitten. Bitte weniger auf einmal eingeben.', 'max_tokens');
    if (res.parsed_output == null) throw new AiError('Die KI-Antwort konnte nicht gelesen werden.', 'invalid');
    return res.parsed_output as z.infer<S>;
  } catch (e) {
    throw mapError(e);
  }
}
