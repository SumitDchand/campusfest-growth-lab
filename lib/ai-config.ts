export function aiConfig(values: Record<string, unknown>) {
  const provider = String(values.AI_PROVIDER || 'gemini').trim().toLowerCase();
  if (provider !== 'gemini' && provider !== 'openai') throw Error('Unsupported AI provider');
  const keyName = provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY';
  const modelName = provider === 'gemini' ? 'GEMINI_MODEL' : 'OPENAI_MODEL';
  return {
    provider,
    keyName,
    apiKey: String(values[keyName] || '').trim(),
    model: String(values[modelName] || (provider === 'gemini' ? 'gemini-3.1-flash-lite' : 'gpt-4.1-mini')).trim(),
  };
}
