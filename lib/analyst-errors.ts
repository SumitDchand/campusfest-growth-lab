import {APICallError, RetryError} from 'ai';

// Return fixed public messages; provider errors can contain request data or keys.
export function analystError(error: unknown) {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  if (APICallError.isInstance(cause)) {
    let data: any = cause.data;
    if (!data && cause.responseBody) {
      try { data = JSON.parse(cause.responseBody); } catch { /* Use generic fallback. */ }
    }
    const code = data?.error?.code;
    const type = data?.error?.type;
    if (cause.statusCode === 429 &&
        (code === 'credit_balance_exhausted' || code === 'insufficient_quota' || type === 'insufficient_quota')) {
      return {status: 503, code: 'api_credits_required', error: 'The AI provider reports no available API credits or quota. The workspace owner needs to check the selected provider’s billing or quota before the analyst can answer. Your dashboard and saved data remain available. No execution action was confirmed.'};
    }
    if (cause.statusCode === 429 && data?.error?.status === 'RESOURCE_EXHAUSTED') {
      return {status: 429, code: 'ai_quota_exceeded', error: 'Gemini’s request or token quota has been reached. Wait for the quota to reset or check the project’s free-tier limits in Google AI Studio. No paid provider fallback was used. No execution action was confirmed.'};
    }
    if (cause.statusCode === 429) {
      return {status: 429, code: 'ai_rate_limited', error: 'The AI provider is receiving requests too quickly. Wait briefly, then retry. No execution action was confirmed.'};
    }
    if (cause.statusCode === 401 || cause.statusCode === 403) {
      return {status: 503, code: 'ai_authentication_failed', error: 'The AI provider rejected the configured API key. The workspace owner needs to update the server-side connection. No execution action was confirmed.'};
    }
    if (cause.statusCode === 404) {
      return {status: 503, code: 'ai_model_unavailable', error: 'The configured AI model is unavailable for this API project. The workspace owner needs to select an available model. No execution action was confirmed.'};
    }
  }
  return {status: 502, code: 'ai_request_failed', error: 'The analyst could not complete this request. Check the model connection and retry. No execution action was confirmed.'};
}
