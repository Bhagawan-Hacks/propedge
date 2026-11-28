export interface SymbolInfo {
  value: string;
  label: string;
  name: string;
  tvSymbol: string;
  crypto: boolean;
  decimals: number;
  baselinePrice: number;
}

export const TRADEABLE_SYMBOLS: SymbolInfo[] = [
  { value: 'XAUUSD',  label: 'XAU/USD',  name: 'Gold Spot',       tvSymbol: 'OANDA:XAUUSD',   crypto: false, decimals: 2, baselinePrice: 3652.32 },
  { value: 'EURUSD',  label: 'EUR/USD',  name: 'Euro / US Dollar', tvSymbol: 'FX:EURUSD',       crypto: false, decimals: 5, baselinePrice: 1.0932 },
  { value: 'GBPUSD',  label: 'GBP/USD',  name: 'British Pound',   tvSymbol: 'FX:GBPUSD',       crypto: false, decimals: 5, baselinePrice: 1.3094 },
  { value: 'USDJPY',  label: 'USD/JPY',  name: 'US Dollar / Yen', tvSymbol: 'FX:USDJPY',       crypto: false, decimals: 3, baselinePrice: 159.52 },
  { value: 'BTCUSDT', label: 'BTC/USDT', name: 'Bitcoin',         tvSymbol: 'BINANCE:BTCUSDT', crypto: true,  decimals: 2, baselinePrice: 59161.0 },
  { value: 'ETHUSDT', label: 'ETH/USDT', name: 'Ethereum',        tvSymbol: 'BINANCE:ETHUSDT', crypto: true,  decimals: 2, baselinePrice: 1643.82 },
  { value: 'SOLUSDT', label: 'SOL/USDT', name: 'Solana',          tvSymbol: 'BINANCE:SOLUSDT', crypto: true,  decimals: 2, baselinePrice: 70.39 },
  { value: 'BNBUSDT', label: 'BNB/USDT', name: 'BNB',             tvSymbol: 'BINANCE:BNBUSDT', crypto: true,  decimals: 2, baselinePrice: 589.8 },
  { value: 'XRPUSDT', label: 'XRP/USDT', name: 'XRP',             tvSymbol: 'BINANCE:XRPUSDT', crypto: true,  decimals: 4, baselinePrice: 0.9612 },
];

const EXTRA_CRYPTO_SYMBOLS = new Set([
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT',
  'BTCUSD', 'ETHUSD', 'SOLUSD', 'ADAUSDT', 'AVAXUSDT', 'LINKUSDT',
]);

export function normalizeSymbol(symbol: string): string {
  return symbol.replace('/', '').trim().toUpperCase();
}

export function getSymbolInfo(symbol: string): SymbolInfo | undefined {
  const clean = normalizeSymbol(symbol);
  return TRADEABLE_SYMBOLS.find((s) => s.value === clean);
}

export function isCryptoSymbol(symbol: string): boolean {
  const clean = normalizeSymbol(symbol);
  const info = getSymbolInfo(clean);
  if (info) return info.crypto;
  return EXTRA_CRYPTO_SYMBOLS.has(clean) || clean.endsWith('USDT');
}

export function getSymbolDecimals(symbol: string): number {
  const clean = normalizeSymbol(symbol);
  const info = getSymbolInfo(clean);
  if (info) return info.decimals;
  if (clean.includes('JPY')) return 3;
  if (['EURUSD', 'GBPUSD', 'AUDUSD', 'NZDUSD', 'USDCAD', 'USDCHF'].includes(clean)) return 5;
  return 2;
}

export function formatSymbolPrice(price: number, symbol: string): string {
  const decimals = getSymbolDecimals(symbol);
  return price.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Checks if a symbol's market is currently open.
 * - Crypto trades 24/7.
 * - Forex & Gold (XAUUSD, EURUSD, GBPUSD, USDJPY) close on weekends.
 */
export function isMarketOpen(symbol: string, now: Date = new Date()): boolean {
  if (isCryptoSymbol(symbol)) return true;

  const utcDay = now.getUTCDay(); // 0=Sun, 5=Fri, 6=Sat
  const utcHour = now.getUTCHours();

  if (utcDay === 6) return false;
  if (utcDay === 0 && utcHour < 22) return false;
  if (utcDay === 5 && utcHour >= 22) return false;

  return true;
}

export function getMarketClosedMessage(symbol: string): string {
  const clean = normalizeSymbol(symbol);
  return `${clean} market is closed on weekends.`;
}
