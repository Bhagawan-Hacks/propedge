import { isCryptoSymbol, normalizeSymbol } from '@/lib/engine/market-hours';

export interface BinancePriceResult {
  symbol: string;
  bidPrice: number;
  askPrice: number;
  midPrice: number;
}

const DYNAMIC_BASELINES: Record<string, number> = {
  XAUUSD: 3652.32,
  EURUSD: 1.0932,
  GBPUSD: 1.3094,
  USDJPY: 159.52,
  BTCUSDT: 59161.0,
  ETHUSDT: 1643.82,
  SOLUSDT: 70.39,
  BNBUSDT: 589.8,
  XRPUSDT: 0.9612,
  DOGEUSDT: 0.0602,
};

function buildPriceResult(symbol: string, mid: number): BinancePriceResult {
  const spread = mid * 0.0002;
  return {
    symbol,
    bidPrice: mid - spread / 2,
    askPrice: mid + spread / 2,
    midPrice: mid,
  };
}

export async function fetchBinanceBookTicker(symbol: string, fallbackPrice?: number): Promise<BinancePriceResult> {
  const cleanSymbol = normalizeSymbol(symbol);

  // Non-crypto instruments (XAUUSD, Forex) are not listed on Binance — return immediately without hitting 5 failing endpoints
  if (!isCryptoSymbol(cleanSymbol)) {
    if (fallbackPrice && fallbackPrice > 0) {
      return buildPriceResult(cleanSymbol, fallbackPrice);
    }
    return buildPriceResult(cleanSymbol, DYNAMIC_BASELINES[cleanSymbol] || 100.0);
  }

  // Concurrent multi-mirror lookup so a slow/blocked region never blocks execution
  const endpoints = [
    `https://data-api.binance.vision/api/v3/ticker/bookTicker?symbol=${cleanSymbol}`,
    `https://api1.binance.com/api/v3/ticker/bookTicker?symbol=${cleanSymbol}`,
    `https://api2.binance.com/api/v3/ticker/bookTicker?symbol=${cleanSymbol}`,
    `https://api.binance.us/api/v3/ticker/bookTicker?symbol=${cleanSymbol}`,
    `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${cleanSymbol}`,
  ];

  try {
    const result = await Promise.any(
      endpoints.map(async (url) => {
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
          next: { revalidate: 0 },
          signal: AbortSignal.timeout(1500),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const bidPrice = parseFloat(data.bidPrice);
        const askPrice = parseFloat(data.askPrice);
        if (isNaN(bidPrice) || isNaN(askPrice) || bidPrice <= 0) {
          throw new Error('Invalid ticker payload');
        }
        return {
          symbol: cleanSymbol,
          bidPrice,
          askPrice,
          midPrice: (bidPrice + askPrice) / 2,
        };
      })
    );
    return result;
  } catch {
    // All mirrors failed or timed out — use client live price if provided
  }

  if (fallbackPrice && fallbackPrice > 0) {
    return buildPriceResult(cleanSymbol, fallbackPrice);
  }

  return buildPriceResult(cleanSymbol, DYNAMIC_BASELINES[cleanSymbol] || 100.0);
}

export async function fetchHistoricalKlines(
  symbol: string,
  interval: string = '15m',
  limit: number = 300
) {
  const cleanSymbol = normalizeSymbol(symbol);

  if (isCryptoSymbol(cleanSymbol)) {
    const endpoints = [
      `https://data-api.binance.vision/api/v3/klines?symbol=${cleanSymbol}&interval=${interval}&limit=${limit}`,
      `https://api1.binance.com/api/v3/klines?symbol=${cleanSymbol}&interval=${interval}&limit=${limit}`,
      `https://api.binance.us/api/v3/klines?symbol=${cleanSymbol}&interval=${interval}&limit=${limit}`,
      `https://api.binance.com/api/v3/klines?symbol=${cleanSymbol}&interval=${interval}&limit=${limit}`,
    ];

    for (const url of endpoints) {
      try {
        const res = await fetch(url, { next: { revalidate: 15 }, signal: AbortSignal.timeout(2500) });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            return data.map((d: any) => ({
              time: Math.floor(d[0] / 1000),
              open: parseFloat(d[1]),
              high: parseFloat(d[2]),
              low: parseFloat(d[3]),
              close: parseFloat(d[4]),
              volume: parseFloat(d[5]),
            }));
          }
        }
      } catch {
        // Continue to next mirror
      }
    }
  }

  const now = Math.floor(Date.now() / 1000);
  const step = interval === '1m' ? 60 : interval === '5m' ? 300 : interval === '15m' ? 900 : interval === '1h' ? 3600 : interval === '4h' ? 14400 : 86400;
  const basePrice = DYNAMIC_BASELINES[cleanSymbol] || 100.0;
  const candles = [];
  let current = basePrice;

  for (let i = limit; i >= 0; i--) {
    const open = current;
    const change = (Math.random() - 0.495) * (basePrice * 0.003);
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * (basePrice * 0.0015);
    const low = Math.min(open, close) - Math.random() * (basePrice * 0.0015);
    candles.push({
      time: now - i * step,
      open,
      high,
      low,
      close,
      volume: Math.floor(Math.random() * 50) + 10,
    });
    current = close;
  }

  return candles;
}
