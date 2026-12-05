function integer(value, fallback, min, max) {
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)) || Number(value)<min || Number(value)>max) throw new Error('Invalid numeric configuration');
  return Number(value);
}
export function settings(env=process.env) {
  return Object.freeze({aiKey:env.OPENAI_API_KEY||'',aiModel:env.OPENAI_MODEL||'gpt-4.1-mini',port:integer(env.PORT,5000,1,65535), host:env.HOST || '127.0.0.1', maxInput:integer(env.MAX_INPUT_LENGTH,20000,1,20000), maxUrls:integer(env.MAX_URLS,30,1,30), rateLimit:integer(env.RATE_LIMIT,60,1,10000), origins:(env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000').split(',').map(s=>s.trim()).filter(Boolean).map(s=>{const u=new URL(s); if(!['http:','https:'].includes(u.protocol)||u.origin!==s) throw new Error('Invalid CORS origin'); return s;})});
}
export class InputError extends Error { constructor(message, status=400){super(message);this.status=status;} }
