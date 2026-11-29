import test from 'node:test';
import assert from 'node:assert/strict';
import {APICallError, RetryError} from 'ai';
import {analystError} from '../lib/analyst-errors.ts';

const apiError = (statusCode, error) => new APICallError({
  message: 'Do not expose provider details: secret-test-marker',
  url: 'https://api.openai.com/v1/chat/completions', requestBodyValues: {},
  statusCode, responseBody: JSON.stringify({error})
});

test('depleted API credits produce actionable billing guidance without provider details', () => {
  const result = analystError(apiError(429, {code: 'credit_balance_exhausted', type: 'insufficient_quota'}));
  assert.equal(result.status, 503);
  assert.equal(result.code, 'api_credits_required');
  assert.match(result.error, /billing/);
  assert.doesNotMatch(JSON.stringify(result), /secret-test-marker/);
});
test('SDK retry wrappers retain the underlying quota diagnosis', () => {
  const error = new RetryError({message: 'Retries exhausted', reason: 'maxRetriesExceeded', errors: [apiError(429, {code: 'insufficient_quota'})]});
  assert.equal(analystError(error).code, 'api_credits_required');
});
test('ordinary request rate limits are not described as exhausted credits', () => {
  const result = analystError(apiError(429, {code: 'rate_limit_exceeded'}));
  assert.equal(result.status, 429);
  assert.equal(result.code, 'ai_rate_limited');
  assert.doesNotMatch(result.error, /billing/);
});
test('Gemini quota exhaustion offers free-tier guidance without suggesting an automatic paid fallback', () => {
  const result=analystError(apiError(429,{code:429,status:'RESOURCE_EXHAUSTED'}));
  assert.equal(result.status,429);assert.equal(result.code,'ai_quota_exceeded');
  assert.match(result.error,/Google AI Studio/);assert.doesNotMatch(result.error,/OpenAI/);
});
test('unavailable models produce a configuration error rather than provider switching', () => {
  assert.equal(analystError(apiError(404,{status:'NOT_FOUND'})).code,'ai_model_unavailable');
});
test('authentication failures and unknown failures never expose raw errors', () => {
  assert.equal(analystError(apiError(401, {code: 'invalid_api_key'})).code, 'ai_authentication_failed');
  const result = analystError(new Error('secret-test-marker'));
  assert.equal(result.status, 502);
  assert.doesNotMatch(JSON.stringify(result), /secret-test-marker/);
});
