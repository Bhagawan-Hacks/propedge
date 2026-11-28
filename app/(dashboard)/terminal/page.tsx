'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  Clock,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TradingAccount, Position, Trade, Order } from '@/types';
import { PositionsTable } from '@/components/terminal/positions-table';
import { calculatePnL } from '@/lib/engine/pnl';
import {
  TRADEABLE_SYMBOLS,
  isMarketOpen,
  getMarketClosedMessage,
  formatSymbolPrice,
} from '@/lib/engine/market-hours';

const DEMO_ACCOUNT: TradingAccount = {
  id: '00000000-0000-0000-0000-000000000001',
  user_id: '00000000-0000-0000-0000-000000000001',
  plan_id: '11111111-1111-1111-1111-111111111111',
  account_number: 'PE-DEMO-1001',
  status: 'phase1',
  initial_balance: 10000,
  current_balance: 10000,
  current_equity: 10000,
  margin_used: 0,
  free_margin: 10000,
  high_water_mark: 10000,
  day_start_equity: 10000,
  current_trading_day: new Date().toISOString().split('T')[0],
  trading_days_count: 0,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const INITIAL_PRICES: Record<string, number> = Object.fromEntries(
  TRADEABLE_SYMBOLS.map((s) => [s.value, s.baselinePrice])
);

export default function TerminalPage() {
  const supabase = useMemo(() => createClient(), []);
  const containerRef = useRef<HTMLDivElement>(null);

  // Accounts & symbol state
  const [accounts, setAccounts] = useState<TradingAccount[]>([DEMO_ACCOUNT]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>(DEMO_ACCOUNT.id);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('XAUUSD');
  const [livePrices, setLivePrices] = useState<Record<string, number>>(INITIAL_PRICES);

  const [positions, setPositions] = useState<Position[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Quick order controls
  const [orderSize, setOrderSize] = useState<number>(0.1);
  const [leverage] = useState<number>(10);
  const [showAdvancedOrder, setShowAdvancedOrder] = useState<boolean>(false);
  const [stopLoss, setStopLoss] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [orderSubmitting, setOrderSubmitting] = useState<boolean>(false);
  const [orderToast, setOrderToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Bottom drawer state (Trading Panel / Order Book)
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Periodically evaluate market hours so transitions work live
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const activeAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0] || DEMO_ACCOUNT;
  const currentSymbolInfo = TRADEABLE_SYMBOLS.find((s) => s.value === selectedSymbol) || TRADEABLE_SYMBOLS[0];
  const currentSymbolPrice = livePrices[selectedSymbol] ?? currentSymbolInfo.baselinePrice;
  const spread = currentSymbolPrice * 0.0001;
  const bidPrice = currentSymbolPrice - spread;
  const askPrice = currentSymbolPrice + spread;
  const marketOpen = isMarketOpen(selectedSymbol, new Date(nowTick));

  // Real-time prices: initial Binance REST snapshot + WebSocket for crypto, market-hours-aware micro-ticks for forex/gold
  useEffect(() => {
    let cancelled = false;

    async function fetchInitialCryptoPrices() {
      const endpoints = [
        'https://data-api.binance.vision/api/v3/ticker/price?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22,%22SOLUSDT%22%5D',
        'https://api.binance.com/api/v3/ticker/price?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22,%22SOLUSDT%22%5D',
      ];
      for (const url of endpoints) {
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
          if (!res.ok) continue;
          const rows = await res.json();
          if (!cancelled && Array.isArray(rows)) {
            const updates: Record<string, number> = {};
            for (const row of rows) {
              const p = parseFloat(row.price);
              if (row.symbol && !isNaN(p) && p > 0) {
                updates[row.symbol.toUpperCase()] = p;
              }
            }
            if (Object.keys(updates).length > 0) {
              setLivePrices((prev) => ({ ...prev, ...updates }));
              break;
            }
          }
        } catch {}
      }
    }

    fetchInitialCryptoPrices();

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(
        'wss://stream.binance.com:9443/ws/btcusdt@miniTicker/ethusdt@miniTicker/solusdt@miniTicker'
      );
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const s = data.s ? data.s.toUpperCase() : '';
          const p = parseFloat(data.c);
          if (s && !isNaN(p) && p > 0) {
            setLivePrices((prev) => ({ ...prev, [s]: p }));
          }
        } catch {}
      };
    } catch {}

    // Only simulate micro-ticks when Forex & Gold markets are open
    const interval = setInterval(() => {
      if (!isMarketOpen('XAUUSD')) return;
      setLivePrices((prev) => {
        const jitterXAU = (Math.random() - 0.5) * 0.4;
        const jitterEUR = (Math.random() - 0.5) * 0.0003;
        const jitterGBP = (Math.random() - 0.5) * 0.0003;
        const jitterJPY = (Math.random() - 0.5) * 0.03;
        return {
          ...prev,
          XAUUSD: parseFloat(((prev['XAUUSD'] || 3652.32) + jitterXAU).toFixed(2)),
          EURUSD: parseFloat(((prev['EURUSD'] || 1.0932) + jitterEUR).toFixed(5)),
          GBPUSD: parseFloat(((prev['GBPUSD'] || 1.3094) + jitterGBP).toFixed(5)),
          USDJPY: parseFloat(((prev['USDJPY'] || 159.52) + jitterJPY).toFixed(3)),
        };
      });
    }, 1500);

    return () => {
      cancelled = true;
      if (ws) ws.close();
      clearInterval(interval);
    };
  }, []);

  // Mount Official TradingView Advanced Widget whenever selectedSymbol changes
  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.innerHTML = '';

    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';
    containerRef.current.appendChild(widgetContainer);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: currentSymbolInfo.tvSymbol,
      interval: '5',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      enable_publishing: false,
      allow_symbol_change: true,
      calendar: true,
      support_host: 'https://www.tradingview.com',
      hide_side_toolbar: false,
      hide_top_toolbar: false,
      withdateranges: true,
      save_image: true,
      hide_volume: false,
      details: true,
      hotlist: true,
      news: ['headlines'],
      watchlist: TRADEABLE_SYMBOLS.map((s) => s.tvSymbol),
      studies: ['STD;EMA', 'STD;RSI'],
      backgroundColor: '#131722',
      gridColor: 'rgba(240, 243, 250, 0.06)',
    });

    containerRef.current.appendChild(script);
  }, [currentSymbolInfo.tvSymbol]);

  // Fetch account, positions, trades, and orders
  const loadAccountData = useCallback(async () => {
    try {
      const { data: accs } = await supabase
        .from('trading_accounts')
        .select('*')
        .order('created_at', { ascending: false });

      let accId = selectedAccountId;
      if (accs && accs.length > 0) {
        const typedAccs = accs as TradingAccount[];
        setAccounts(typedAccs);
        if (!typedAccs.find((a) => a.id === selectedAccountId)) {
          accId = typedAccs[0].id;
          setSelectedAccountId(accId);
        }
      }

      const targetAccId = accId || DEMO_ACCOUNT.id;

      const [posRes, trsRes, ordsRes] = await Promise.all([
        supabase.from('positions').select('*').eq('account_id', targetAccId).order('opened_at', { ascending: false }),
        supabase.from('trades').select('*').eq('account_id', targetAccId).order('closed_at', { ascending: false }).limit(50),
        supabase.from('orders').select('*').eq('account_id', targetAccId).order('created_at', { ascending: false }).limit(20),
      ]);

      if (posRes.data) setPositions(posRes.data);
      if (trsRes.data) setTrades(trsRes.data);
      if (ordsRes.data) setOrders(ordsRes.data);
    } catch (err) {
      console.warn('Terminal fetch error:', err);
    }
  }, [selectedAccountId, supabase]);

  useEffect(() => {
    loadAccountData();

    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel('terminal-page-updates')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'positions' }, () => loadAccountData())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => loadAccountData())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'trades' }, () => loadAccountData())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'trading_accounts' }, () => loadAccountData())
        .subscribe();
    } catch {}

    const poll = setInterval(() => loadAccountData(), 3000);

    return () => {
      if (channel) supabase.removeChannel(channel);
      clearInterval(poll);
    };
  }, [loadAccountData, supabase]);

  // Live unrealized P&L
  const totalUnrealizedPnl = positions.reduce((acc, pos) => {
    const current = livePrices[pos.symbol] ?? Number(pos.current_price) ?? Number(pos.entry_price);
    const pnl = calculatePnL(pos.side, Number(pos.size), Number(pos.entry_price), current, false);
    return acc + pnl.grossPnl;
  }, 0);

  const liveEquity = Number(activeAccount.current_balance) + totalUnrealizedPnl;
  const pnlPercent = Number(activeAccount.current_balance) > 0
    ? (totalUnrealizedPnl / Number(activeAccount.current_balance)) * 100
    : 0;

  // Execute quick order (Buy or Sell)
  async function handleQuickTrade(side: 'BUY' | 'SELL') {
    if (!marketOpen) {
      setOrderToast({ type: 'error', message: getMarketClosedMessage(selectedSymbol) });
      setTimeout(() => setOrderToast(null), 5000);
      return;
    }
    if (orderSize <= 0) {
      setOrderToast({ type: 'error', message: 'Size must be greater than 0' });
      return;
    }

    setOrderSubmitting(true);
    setOrderToast(null);

    try {
      const execPrice = side === 'BUY' ? askPrice : bidPrice;
      const res = await fetch('/api/trades/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId: activeAccount.id,
          symbol: selectedSymbol,
          side,
          type: 'MARKET',
          size: orderSize,
          leverage,
          clientPrice: execPrice,
          stopLoss: stopLoss ? parseFloat(stopLoss) : null,
          takeProfit: takeProfit ? parseFloat(takeProfit) : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Trade execution rejected');
      }

      setOrderToast({
        type: 'success',
        message: `${side} ${orderSize} ${selectedSymbol} @ $${formatSymbolPrice(data.executedPrice ?? execPrice, selectedSymbol)}`,
      });

      await loadAccountData();
      setIsDrawerOpen(true);
      setTimeout(() => setOrderToast(null), 4000);
    } catch (err: any) {
      setOrderToast({ type: 'error', message: err.message || 'Failed to place order' });
      setTimeout(() => setOrderToast(null), 5000);
    } finally {
      setOrderSubmitting(false);
    }
  }

  // Close position from chart HUD
  async function handleClosePosition(pos: Position) {
    try {
      const clientPrice = livePrices[pos.symbol] ?? Number(pos.current_price) ?? Number(pos.entry_price);
      await fetch('/api/trades/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ positionId: pos.id, reason: 'MANUAL', clientPrice }),
      });
      await loadAccountData();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#131722] z-50 flex flex-col select-none">
      {/* 1. TOP HEADER BAR */}
      <header className="h-11 bg-[#131722] border-b border-[#2a2e39] px-3 flex items-center justify-between z-[999] shrink-0 text-xs">
        <div className="flex items-center space-x-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs shadow-[0_0_15px_rgba(139,92,246,0.4)] border border-violet-400/30 transition-transform active:scale-95"
            title="Return to Main Dashboard"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>

          <div className="hidden sm:flex items-center space-x-2 border-l border-[#2a2e39] pl-3">
            <span className="font-extrabold text-sm text-white tracking-wide">
              Prop<span className="text-violet-400">Edge</span>
            </span>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
              Pro Terminal
            </span>
          </div>
        </div>

        {/* Center: Synced Asset Selector + Live Price */}
        <div className="hidden md:flex items-center space-x-2 font-mono text-xs">
          <span className="text-slate-400">Trade Asset:</span>
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            aria-label="Select trading asset"
            className="font-bold text-white bg-[#1e222d] px-2 py-0.5 rounded border border-[#2a2e39] outline-none cursor-pointer hover:border-violet-500/50"
          >
            {TRADEABLE_SYMBOLS.map((sym) => (
              <option key={sym.value} value={sym.value} className="bg-[#131722] text-white">
                {sym.label} {!isMarketOpen(sym.value, new Date(nowTick)) ? '(Closed)' : ''}
              </option>
            ))}
          </select>
          <span className="text-emerald-400 font-bold">
            ${formatSymbolPrice(currentSymbolPrice, selectedSymbol)}
          </span>
          {!marketOpen && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px]">
              <Clock className="h-3 w-3" /> CLOSED
            </span>
          )}
        </div>

        {/* Right: Balance, Equity, Live P/L */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="flex flex-col items-end leading-tight">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-semibold">Balance</span>
            <span className="font-bold text-slate-200">
              ${Number(activeAccount.current_balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="h-6 w-px bg-[#2a2e39]" />

          <div className="flex flex-col items-end leading-tight">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-semibold">Equity</span>
            <span className="font-bold text-white">
              ${liveEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="h-6 w-px bg-[#2a2e39]" />

          <div className="flex flex-col items-end leading-tight">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-semibold">Unrealized P&L</span>
            <div className={`flex items-center gap-1 font-bold ${totalUnrealizedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {totalUnrealizedPnl >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span>{totalUnrealizedPnl >= 0 ? '+' : ''}${totalUnrealizedPnl.toFixed(2)}</span>
              <span className="text-[10px]">({totalUnrealizedPnl >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 w-full relative min-h-0">
        {/* TradingView Widget */}
        <div
          ref={containerRef}
          className="tradingview-widget-container w-full h-full"
          style={{ height: '100%', width: '100%' }}
        />

        {/* 2A. BUY / SELL FLOATING WIDGET */}
        <div className="absolute top-14 left-14 z-[999] flex flex-col gap-1.5 bg-[#1e222d]/95 p-2 rounded-xl border border-[#2a2e39] shadow-2xl backdrop-blur-md">
          {/* Symbol Selector Pills (syncs chart + Buy/Sell price) */}
          <div className="flex flex-wrap gap-1 pb-1 border-b border-[#2a2e39] max-w-[300px]">
            {TRADEABLE_SYMBOLS.map((sym) => {
              const open = isMarketOpen(sym.value, new Date(nowTick));
              return (
                <button
                  key={sym.value}
                  type="button"
                  onClick={() => setSelectedSymbol(sym.value)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition border flex items-center gap-1 ${
                    selectedSymbol === sym.value
                      ? 'bg-violet-600 border-violet-400 text-white shadow-[0_0_8px_rgba(139,92,246,0.5)]'
                      : 'bg-[#131722] border-[#2a2e39] text-slate-400 hover:text-white hover:border-slate-500'
                  }`}
                >
                  <span>{sym.label}</span>
                  {!open && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" title="Market closed" />}
                </button>
              );
            })}
          </div>

          {/* Market Closed Warning */}
          {!marketOpen && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-sans">
              <Clock className="h-3 w-3 shrink-0" />
              <span>{currentSymbolInfo.label} closed — reopens Sun 22:00 UTC</span>
            </div>
          )}

          <div className="flex items-center gap-1">
            {/* Sell */}
            <button
              type="button"
              disabled={orderSubmitting || !marketOpen}
              onClick={() => handleQuickTrade('SELL')}
              className="flex flex-col items-center justify-center px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 active:scale-95 text-white transition font-mono min-w-[95px] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider font-sans text-rose-100">
                {marketOpen ? 'Sell / Short' : 'Closed'}
              </span>
              <span className="text-xs font-black">
                ${formatSymbolPrice(bidPrice, selectedSymbol)}
              </span>
            </button>

            {/* Lot Size Input */}
            <div className="flex flex-col items-center justify-center bg-[#131722] border border-[#2a2e39] rounded-lg px-2 py-1">
              <span className="text-[9px] text-slate-400 font-sans font-semibold uppercase">Lots</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="50"
                value={orderSize}
                onChange={(e) => setOrderSize(Math.max(0.01, parseFloat(e.target.value) || 0.01))}
                className="w-14 bg-transparent text-center font-mono font-bold text-xs text-white outline-none"
              />
            </div>

            {/* Buy */}
            <button
              type="button"
              disabled={orderSubmitting || !marketOpen}
              onClick={() => handleQuickTrade('BUY')}
              className="flex flex-col items-center justify-center px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 active:scale-95 text-white transition font-mono min-w-[95px] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider font-sans text-blue-100">
                {marketOpen ? 'Buy / Long' : 'Closed'}
              </span>
              <span className="text-xs font-black">
                ${formatSymbolPrice(askPrice, selectedSymbol)}
              </span>
            </button>

            {/* Advanced Toggle */}
            <button
              type="button"
              onClick={() => setShowAdvancedOrder(!showAdvancedOrder)}
              className={`p-2 rounded-lg border transition ${showAdvancedOrder ? 'bg-violet-600 border-violet-400 text-white' : 'bg-[#131722] border-[#2a2e39] text-slate-400 hover:text-white'}`}
              title="Configure TP / SL / Leverage"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          {showAdvancedOrder && (
            <div className="pt-2 border-t border-[#2a2e39] grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-sans">Stop Loss ($)</label>
                <input
                  type="number"
                  placeholder="Optional SL"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  className="w-full bg-[#131722] border border-[#2a2e39] rounded px-2 py-1 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-sans">Take Profit ($)</label>
                <input
                  type="number"
                  placeholder="Optional TP"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  className="w-full bg-[#131722] border border-[#2a2e39] rounded px-2 py-1 text-white text-xs outline-none"
                />
              </div>
              <div className="col-span-2 flex items-center justify-between text-[10px] text-slate-400">
                <span>Leverage: {leverage}x</span>
                <span className="text-emerald-400">
                  Req. Margin: ${((orderSize * currentSymbolPrice) / leverage).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 2B. LIVE POSITION P&L HUD */}
        {positions.length > 0 && (
          <div className="absolute top-14 right-80 z-[999] flex flex-col gap-1.5 max-w-sm">
            {positions.map((pos) => {
              const current = livePrices[pos.symbol] ?? Number(pos.current_price) ?? Number(pos.entry_price);
              const pnl = calculatePnL(pos.side, Number(pos.size), Number(pos.entry_price), current, false);
              const isProfit = pnl.grossPnl >= 0;

              return (
                <div
                  key={pos.id}
                  className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg bg-[#1e222d]/95 border border-[#2a2e39] shadow-xl backdrop-blur-md text-xs font-mono"
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${pos.side === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {pos.side}
                    </span>
                    <span className="font-bold text-white">{pos.size} {pos.symbol}</span>
                    <span className="text-slate-400">@ ${formatSymbolPrice(Number(pos.entry_price), pos.symbol)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`font-black ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isProfit ? '+' : ''}${pnl.grossPnl.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleClosePosition(pos)}
                      className="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-[10px] font-sans font-bold transition"
                      title="Close position"
                    >
                      Close ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Order feedback toast */}
        {orderToast && (
          <div className={`absolute top-36 left-14 z-[1000] p-2.5 rounded-lg border text-xs flex items-center gap-2 shadow-2xl backdrop-blur-md ${orderToast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200' : 'bg-rose-950/90 border-rose-500 text-rose-200'}`}>
            {orderToast.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <AlertCircle className="h-4 w-4 text-rose-400" />}
            <span>{orderToast.message}</span>
          </div>
        )}
      </div>

      {/* 3. BOTTOM ORDER BOOK DOCK */}
      <footer className="z-[999] border-t border-[#2a2e39] bg-[#1e222d] shrink-0 transition-all duration-300 flex flex-col">
        <div
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className="h-9 px-4 flex items-center justify-between cursor-pointer hover:bg-[#252936] transition select-none text-xs"
        >
          <div className="flex items-center space-x-3">
            <div className="flex items-center gap-2 font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${positions.length > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                Positions
              </span>
              <span className="px-1.5 rounded-full bg-[#131722] text-[10px] text-slate-300 border border-[#2a2e39]">
                {positions.length}
              </span>
            </div>

            <div className="h-3 w-px bg-[#2a2e39]" />
            <div className="flex items-center gap-1 text-slate-400 text-[11px]">
              <span>Orders:</span>
              <span className="text-white font-mono">{orders.length}</span>
            </div>

            <div className="h-3 w-px bg-[#2a2e39]" />
            <div className="flex items-center gap-1 text-slate-400 text-[11px]">
              <span>Closed Trades:</span>
              <span className="text-white font-mono">{trades.length}</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold">
              <span className="text-slate-400 font-sans text-[11px]">Live P/L:</span>
              <span className={totalUnrealizedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {totalUnrealizedPnl >= 0 ? '+' : ''}${totalUnrealizedPnl.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center gap-1 text-violet-400 hover:text-violet-300 text-xs font-semibold">
              <span>{isDrawerOpen ? 'Hide Order Book' : 'Expand Order Book'}</span>
              {isDrawerOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </div>
          </div>
        </div>

        {isDrawerOpen && (
          <div className="h-64 border-t border-[#2a2e39] bg-[#131722] overflow-y-auto p-2">
            <PositionsTable
              positions={positions}
              trades={trades}
              orders={orders}
              livePrices={livePrices}
              onRefresh={loadAccountData}
            />
          </div>
        )}
      </footer>
    </div>
  );
}
