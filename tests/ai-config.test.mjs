import test from 'node:test';
import assert from 'node:assert/strict';
import {aiConfig} from '../lib/ai-config.ts';

test('Gemini selection cannot silently use an OpenAI key',()=>{
  const c=aiConfig({AI_PROVIDER:'gemini',OPENAI_API_KEY:'unused-openai-test-key'});
  assert.equal(c.provider,'gemini');assert.equal(c.apiKey,'');assert.equal(c.keyName,'GEMINI_API_KEY');
});
test('Gemini is the default and its key stays separate from the OpenAI model',()=>{
  const c=aiConfig({GEMINI_API_KEY:'gemini-test-key',OPENAI_MODEL:'gpt-4.1-mini'});
  assert.equal(c.apiKey,'gemini-test-key');assert.equal(c.model,'gemini-3.1-flash-lite');
});
test('OpenAI requires explicit provider selection and unknown providers fail closed',()=>{
  const c=aiConfig({AI_PROVIDER:'openai',OPENAI_API_KEY:'openai-test-key',GEMINI_API_KEY:'unused-gemini-test-key'});
  assert.equal(c.apiKey,'openai-test-key');assert.equal(c.model,'gpt-4.1-mini');
  assert.throws(()=>aiConfig({AI_PROVIDER:'unknown'}),/Unsupported/);
});
