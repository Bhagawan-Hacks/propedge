import { describe, it, expect } from 'vitest';
import { isCryptoSymbol, isMarketOpen, getSymbolDecimals } from '@/lib/engine/market-hours';

describe('Market Hours & Symbol Guards', () => {
  it('treats crypto pairs as 24/7 open even on Saturday', () => {
    const saturday = new Date('2026-11-28T14:15:00Z');
    expect(isCryptoSymbol('BTCUSDT')).toBe(true);
    expect(isMarketOpen('BTCUSDT', saturday)).toBe(true);
    expect(isMarketOpen('ETHUSDT', saturday)).toBe(true);
    expect(isMarketOpen('SOLUSDT', saturday)).toBe(true);
  });

  it('closes Forex & Gold on Saturday and Sunday before 22:00 UTC', () => {
    const saturday = new Date('2026-11-28T14:15:00Z');
    const sundayBeforeOpen = new Date('2026-11-29T21:30:00Z');
    const fridayAfterClose = new Date('2026-11-27T22:05:00Z');

    expect(isCryptoSymbol('XAUUSD')).toBe(false);
    expect(isMarketOpen('XAUUSD', saturday)).toBe(false);
    expect(isMarketOpen('EURUSD', saturday)).toBe(false);
    expect(isMarketOpen('XAUUSD', sundayBeforeOpen)).toBe(false);
    expect(isMarketOpen('XAUUSD', fridayAfterClose)).toBe(false);
  });

  it('opens Forex & Gold on Sunday 22:00 UTC and weekdays', () => {
    const sundayOpen = new Date('2026-11-29T22:00:00Z');
    const wednesday = new Date('2026-11-25T15:00:00Z');

    expect(isMarketOpen('XAUUSD', sundayOpen)).toBe(true);
    expect(isMarketOpen('XAUUSD', wednesday)).toBe(true);
    expect(isMarketOpen('GBPUSD', wednesday)).toBe(true);
  });

  it('returns accurate decimals per instrument', () => {
    expect(getSymbolDecimals('XAUUSD')).toBe(2);
    expect(getSymbolDecimals('EURUSD')).toBe(5);
    expect(getSymbolDecimals('USDJPY')).toBe(3);
    expect(getSymbolDecimals('BTCUSDT')).toBe(2);
  });
});
