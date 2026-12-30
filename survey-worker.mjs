import { bank, route } from './assets/js/survey-questions.js';
import { assignment, bank as nextBank, isEmergency, pricingQuestion, route as nextRoute, supportedEpisodeRevisions } from './assets/js/survey-v2.js';
import { validPhone } from './assets/js/survey-contact.js';
import { SCHEMA_VERSION, sanitizeApplication, buildGasPayload } from './assets/js/provider-schema.mjs';

function valid(payload) {
  if (!payload || payload.version !== 'cure-market-1' ||
      !/^[0-9a-f-]{36}$/.test(payload.id) || ![0, 1].includes(payload.arm) ||
      typeof payload.reverseTradeoff !== 'boolean' || typeof payload.startedAt !== 'string' ||
      !Number.isFinite(Date.parse(payload.startedAt)) || !Array.isArray(payload.path) ||
      !Array.isArray(payload.exposed) || !payload.answers || typeof payload.answers !== 'object') return false;

  const { answers, exposed } = payload;
  const path = route(answers, payload.arm);
  if (answers.experience === 'emergency' || JSON.stringify(path) !== JSON.stringify(payload.path) ||
      Object.keys(answers).length !== path.length || exposed.length > Object.keys(bank).length ||
      new Set(exposed).size !== exposed.length || !exposed.every(id => Object.hasOwn(bank, id)) ||
      !path.every(id => exposed.includes(id))) return false;

  return path.every(id => {
    const item = bank[id];
    const value = answers[id];
    if (item.amount) return value === '' || (typeof value === 'string' && /^[1-9]\d{0,6}$/.test(value) && Number(value) <= 1000000);
    const values = item.max ? value : [value];
    return Array.isArray(values) && values.length >= 1 && values.length <= (item.max ?? 1) &&
      new Set(values).size === values.length &&
      values.every(choice => item.options.some(([key]) => key === choice));
  });
}

function validNext(payload) {
  if (!/^[0-9a-f-]{36}$/.test(payload.id) || !Number.isInteger(payload.arm) ||
      payload.arm < 0 || payload.arm > 65535 || !['en', 'ar'].includes(payload.language) ||
      typeof payload.startedAt !== 'string' || !Number.isFinite(Date.parse(payload.startedAt)) ||
      !Array.isArray(payload.path) || !Array.isArray(payload.exposed) ||
      (payload.revision !== undefined && ![...supportedEpisodeRevisions, 'universal-pricing'].includes(payload.revision)) ||
      !payload.answers || !payload.details || typeof payload.answers !== 'object' ||
      typeof payload.details !== 'object') return false;

  const { answers, details, exposed } = payload;
  if (isEmergency(answers)) return false;
  const path = nextRoute(answers, payload.arm, payload.revision ?? '');
  if (JSON.stringify(path) !== JSON.stringify(payload.path) ||
      Object.keys(answers).length !== path.length || new Set(exposed).size !== exposed.length ||
      !exposed.every(id => typeof id === 'string' && Object.hasOwn(nextBank, id)) ||
      !path.every(id => exposed.includes(id))) return false;

  const saneText = (text, length) => typeof text === 'string' && text.length <= length;
  if (!Object.entries(details).every(([id, detail]) => path.includes(id) && nextBank[id].other &&
      [answers[id]].flat().includes(nextBank[id].other) && saneText(detail, 160))) return false;

  return path.every(id => {
    const item = nextBank[id];
    const value = answers[id];
    if (item.text) return saneText(value, 1000);
    if (item.optional && value === '') return true;
    const values = item.max ? value : [value];
    return Array.isArray(values) && values.length >= 1 && values.length <= (item.max ?? 1) &&
      new Set(values).size === values.length &&
      (values.length === 1 || !values.some(choice => item.exclusive?.includes(choice))) &&
      values.every(choice => item.options.some(([key]) => key === choice));
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const contact = url.pathname === '/api/survey-contact';
    const provider = url.pathname === '/api/provider-onboarding';
    if (url.pathname !== '/api/survey' && !contact && !provider) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    if (request.headers.get('Origin') !== url.origin) return Response.json({ error: 'origin' }, { status: 403 });
    const raw = await request.text();
    if (raw.length > (provider ? 18000000 : 8000)) return Response.json({ error: 'size' }, { status: 413 });
    let payload;
    try {
      payload = JSON.parse(raw);
      if (provider) {
        if (payload?.version === SCHEMA_VERSION) {
          const clean = sanitizeApplication(payload);
          if (!clean) return Response.json({ error: 'validation' }, { status: 400 });
          payload = buildGasPayload(clean);
        } else if (!payload || typeof payload.id !== 'string' || !payload.answers || typeof payload.answers !== 'object') {
          return Response.json({ error: 'validation' }, { status: 400 });
        }
      } else {
        const next = payload?.version === 'cure-market-2';
        const validPayload = contact ? payload && typeof payload.id === 'string' &&
          /^[0-9a-f-]{36}$/.test(payload.id) && ['en', 'ar'].includes(payload.language) &&
          ['yes', 'no'].includes(payload.opportunity) && typeof payload.name === 'string' &&
          payload.name.length <= 100 && typeof payload.phone === 'string' && validPhone(payload.phone)
          : next ? validNext(payload) : valid(payload);
        if (!validPayload) {
          return Response.json({ error: 'validation' }, { status: 400 });
        }
        if (!contact && next) {
          payload.assignment = assignment(payload.answers, payload.arm, payload.revision);
          if (payload.revision === 'universal-pricing') payload.assignment.pricing = pricingQuestion(payload.arm);
        }
      }
    } catch {
      return Response.json({ error: 'validation' }, { status: 400 });
    }
    if (!env.SURVEY_APPS_SCRIPT_URL || !env.SURVEY_INGEST_TOKEN) {
      return Response.json({ error: 'storage_unavailable' }, { status: 503 });
    }
    try {
      const formFields = provider
        ? {
            form_type: 'provider_onboarding',
            token: env.SURVEY_INGEST_TOKEN,
            provider_payload: JSON.stringify(payload),
          }
        : {
            form_type: contact ? 'market_survey_contact' : 'market_survey',
            token: env.SURVEY_INGEST_TOKEN,
            survey_payload: JSON.stringify(payload),
          };
      const result = await fetch(env.SURVEY_APPS_SCRIPT_URL, {
        method: 'POST',
        body: new URLSearchParams(formFields),
        signal: AbortSignal.timeout(20000),
      });
      const rawText = await result.text();
      let stored = {};
      try {
        stored = JSON.parse(rawText);
      } catch {
        return Response.json({ error: 'storage_unavailable', reason: 'gas_non_json', status: result.status, isHtml: rawText.trim().startsWith('<') }, { status: 502 });
      }
      if (result.ok && stored.saved === payload.id) return Response.json({ saved: stored.saved });
      return Response.json({ error: 'storage_unavailable', reason: stored.error || 'unexpected_gas_response', status: result.status }, { status: 502 });
    } catch (err) {
      const msg = String(err?.message || '');
      const reason = err?.name === 'TimeoutError' ? 'gas_timeout' : (msg.includes('URL') ? 'invalid_gas_url' : (err?.name || 'fetch_failed'));
      return Response.json({ error: 'storage_unavailable', reason }, { status: 502 });
    }
  },
};
