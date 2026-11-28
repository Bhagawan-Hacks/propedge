'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, LayoutDashboard, Sparkles } from 'lucide-react';

export default function TerminalPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showExitPill, setShowExitPill] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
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
      symbol: 'OANDA:XAUUSD',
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
      watchlist: [
        'OANDA:XAUUSD',
        'FX:EURUSD',
        'FX:GBPUSD',
        'FX:USDJPY',
        'BINANCE:BTCUSDT',
        'BINANCE:ETHUSDT',
        'BINANCE:SOLUSDT',
      ],
      studies: [
        'STD;EMA',
        'STD;RSI',
      ],
      backgroundColor: '#131722',
      gridColor: 'rgba(240, 243, 250, 0.06)',
    });

    containerRef.current.appendChild(script);
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#131722] z-50 flex flex-col">
      {/* Floating subtle overlay menu to allow traders to return to dashboard */}
      <div 
        className="absolute top-2 left-14 z-[9999] transition-all duration-300"
        onMouseEnter={() => setShowExitPill(true)}
        onMouseLeave={() => setShowExitPill(false)}
      >
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1e222d]/90 hover:bg-[#2a2e39] border border-[#2a2e39] text-[11px] font-medium text-slate-300 hover:text-white shadow-lg transition backdrop-blur-md"
          title="Return to Dashboard"
        >
          <ArrowLeft className="h-3 w-3 text-violet-400" />
          <span className="font-semibold">PropEdge</span>
          <span className="text-slate-500">|</span>
          <LayoutDashboard className="h-3 w-3 text-slate-400" />
          <span>Dashboard</span>
        </Link>
      </div>

      {/* 100% Full Screen TradingView Advanced Terminal */}
      <div className="flex-1 w-full h-full relative">
        <div
          ref={containerRef}
          className="tradingview-widget-container w-full h-full"
          style={{ height: '100%', width: '100%' }}
        />
      </div>
    </div>
  );
}
