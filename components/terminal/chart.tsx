'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Sparkles, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ChartProps {
  symbol: string;
  onPriceUpdate?: (price: number) => void;
}

export function TradingChart({ symbol, onPriceUpdate }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Normalize symbol (e.g., BTCUSDT -> BINANCE:BTCUSDT)
  const cleanSymbol = symbol.toUpperCase().replace('/', '');
  const tvSymbol = cleanSymbol.includes(':') ? cleanSymbol : `BINANCE:${cleanSymbol}`;

  // Real-time price stream from Binance WebSocket for the order panel & PnL engine
  useEffect(() => {
    let ws: WebSocket | null = null;
    try {
      const streamSymbol = cleanSymbol.toLowerCase();
      ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streamSymbol}@miniTicker`);
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const price = parseFloat(data.c);
          if (!isNaN(price) && onPriceUpdate) {
            onPriceUpdate(price);
          }
        } catch {
          // ignore parse errors
        }
      };
    } catch (err) {
      console.warn('Binance price ticker websocket note:', err);
    }

    return () => {
      if (ws) {
        try {
          ws.close();
        } catch {}
      }
    };
  }, [cleanSymbol, onPriceUpdate]);

  // Inject the Official TradingView Advanced Real-Time Chart Widget
  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget on symbol change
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
      symbol: tvSymbol,
      interval: '15',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      enable_publishing: false,
      allow_symbol_change: true,
      calendar: false,
      support_host: 'https://www.tradingview.com',
      hide_side_toolbar: false,
      hide_top_toolbar: false,
      withdateranges: true,
      save_image: true,
      hide_volume: false,
      studies: [
        'STD;EMA',
        'STD;RSI',
        'STD;MACD',
      ],
      backgroundColor: '#06080f',
      gridColor: 'rgba(30, 41, 59, 0.3)',
      toolbar_bg: '#070a16',
      overrides: {
        'paneProperties.background': '#06080f',
        'paneProperties.backgroundType': 'solid',
        'mainSeriesProperties.candleStyle.upColor': '#10b981',
        'mainSeriesProperties.candleStyle.downColor': '#ef4444',
        'mainSeriesProperties.candleStyle.drawWick': true,
        'mainSeriesProperties.candleStyle.drawBorder': true,
        'mainSeriesProperties.candleStyle.borderColor': '#10b981',
        'mainSeriesProperties.candleStyle.borderUpColor': '#10b981',
        'mainSeriesProperties.candleStyle.borderDownColor': '#ef4444',
        'mainSeriesProperties.candleStyle.wickUpColor': '#10b981',
        'mainSeriesProperties.candleStyle.wickDownColor': '#ef4444',
      },
    });

    containerRef.current.appendChild(script);
  }, [tvSymbol]);

  const toggleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full h-full flex flex-col rounded-xl overflow-hidden bg-[#06080f] border border-[#141e32] shadow-2xl ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#070a16] border-b border-[#141e32] shrink-0 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-300 font-semibold font-mono text-[11px]">
            <Sparkles className="h-3 w-3 text-violet-400" />
            TradingView Advanced Chart
          </div>
          <span className="text-slate-300 font-mono text-[11px] font-bold">
            {cleanSymbol}
          </span>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Feed
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleFullscreen}
            className="h-6 px-2 text-[11px] text-slate-400 hover:text-white hover:bg-slate-800"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5 mr-1" /> : <Maximize2 className="h-3.5 w-3.5 mr-1" />}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </Button>
        </div>
      </div>

      {/* TradingView Widget Container */}
      <div className="flex-1 w-full min-h-0 relative">
        <div
          ref={containerRef}
          className="tradingview-widget-container w-full h-full"
          style={{ height: '100%', width: '100%' }}
        />
      </div>
    </div>
  );
}
