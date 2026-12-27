import { fail } from '../middleware/http.js';

export async function exchangeRate(req, res) {
  const { target = 'KZT' } = req.query;
  if (!['KZT', 'EUR', 'GBP'].includes(target)) {
    return fail(res, 400, 'Target must be KZT, EUR or GBP');
  }
  let rate;
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error();
    const data = await response.json();
    rate = data.rates?.[target];
    if (data.result !== 'success' || data.base_code !== 'USD' || !Number.isFinite(rate) || rate <= 0) {
      throw new Error();
    }
  } catch {
    return fail(res, 502, 'Exchange rate service unavailable');
  }
  return res.json({ base: 'USD', target, rate });
}
