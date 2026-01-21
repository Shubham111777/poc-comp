'use client';

import { useState, useEffect } from 'react';
import NotificationBell from './NotificationBell';

export default function Header() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [timeRange, setTimeRange] = useState('1h');

  useEffect(() => {
    // Only set time on client side to avoid hydration mismatch
    setCurrentTime(new Date());
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        setCurrentTime(new Date());
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const environments = ['Production', 'QA', 'DR', 'Dev'];
  const [selectedEnv, setSelectedEnv] = useState('Production');

  return (
    <header className="h-16 bg-[var(--header-bg)] border-b border-[var(--border-color)] flex items-center justify-between px-6 fixed top-0 left-64 right-0 z-40">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-sm font-medium">Live</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <label className="text-sm text-[var(--text-secondary)]">Environment:</label>
          <select
            value={selectedEnv}
            onChange={(e) => setSelectedEnv(e.target.value)}
            className="px-3 py-1.5 text-sm border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {environments.map((env) => (
              <option key={env} value={env}>{env}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-[var(--text-secondary)]">Time Range:</label>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-1.5 text-sm border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="15m">Last 15 minutes</option>
            <option value="1h">Last 1 hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="auto-refresh"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="auto-refresh" className="text-sm text-[var(--text-secondary)]">
            Auto-refresh
          </label>
        </div>

        <div className="text-xs text-[var(--text-secondary)]">
          Last updated: {currentTime ? currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }) : '--:--:--'}
        </div>

        <NotificationBell />
      </div>
    </header>
  );
}
