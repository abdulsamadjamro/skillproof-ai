import { ENV } from './env.js';

export const AI_PROVIDERS = {
  gemini: {
    id: 'gemini',
    name: 'Google Gemini API (Free Tier)',
    defaultModel: 'gemini-2.0-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    freeTierLimits: {
      rpm: '5–15 requests/minute (model-dependent)',
      tpm: '250,000 tokens/minute',
      rpd: '20–500 requests/day (resets midnight PT)',
      creditCardRequired: false,
      notes: 'Free tier covers Flash / Flash-Lite models per project. Returns HTTP 429 on quota exhaustion.',
    },
  },
  'openai-compatible': {
    id: 'openai-compatible',
    name: 'OpenAI-Compatible REST Provider',
    defaultModel: 'gpt-4o-mini',
    baseUrl: 'https://api.openai.com/v1',
    freeTierLimits: {
      notes: 'Depends on selected provider (e.g. Groq / OpenRouter free tier or paid OpenAI key).',
    },
  },
};

export function getActiveAIProviderConfig() {
  const providerId = ENV.aiProvider && AI_PROVIDERS[ENV.aiProvider] ? ENV.aiProvider : 'gemini';
  const preset = AI_PROVIDERS[providerId];
  return {
    providerId,
    name: preset.name,
    model: ENV.aiModel || preset.defaultModel,
    baseUrl: ENV.aiBaseUrl || preset.baseUrl,
    hasApiKey: Boolean(ENV.aiApiKey && ENV.aiApiKey.trim().length > 0),
    timeoutMs: 20000,
    freeTierLimits: preset.freeTierLimits,
  };
}
