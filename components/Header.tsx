'use client';

import { useState, useEffect } from 'react';
import NotificationBell from './NotificationBell';
import { useInfra, TimeRange } from './contexts/InfraContext';
import { Zone, Environment, ServerScope } from '@/types/infra';

export default function Header() {
  const { zone, environment, serverScope, timeRange, searchQuery, setZone, setEnvironment, setServerScope, setTimeRange, setSearchQuery } = useInfra();
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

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

  const zones: Zone[] = ['DC-MUMBAI', 'DC-BANGALORE', 'DR-SITE', 'ALL'];
  const environments: Environment[] = ['PROD', 'UAT', 'DR', 'ALL'];
  const serverScopes: ServerScope[] = ['ALL_SERVERS', 'CRITICAL_ONLY', 'MY_SERVERS', 'CUSTOM_GROUP'];

  const formatServerScope = (scope: ServerScope): string => {
    return scope.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' ');
  };

  return (
    <header className="h-16 bg-[var(--header-bg)] border-b border-[var(--border-color-strong)] flex items-center justify-between px-6 fixed top-0 left-64 right-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        {/* Zone Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--text-secondary)] whitespace-nowrap">Zone:</label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value as Zone)}
            className="px-2 py-1 text-sm border border-[var(--border-color)] rounded-md bg-[var(--surface)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[140px]"
          >
            {zones.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>

        {/* Environment Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--text-secondary)] whitespace-nowrap">Environment:</label>
          <select
            value={environment}
            onChange={(e) => setEnvironment(e.target.value as Environment)}
            className="px-2 py-1 text-sm border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[100px]"
          >
            {environments.map((env) => (
              <option key={env} value={env}>{env}</option>
            ))}
          </select>
        </div>

        {/* Server Scope Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--text-secondary)] whitespace-nowrap">Scope:</label>
          <select
            value={serverScope}
            onChange={(e) => setServerScope(e.target.value as ServerScope)}
            className="px-2 py-1 text-sm border border-[var(--border-color)] rounded-md bg-[var(--surface)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[140px]"
          >
            {serverScopes.map((scope) => (
              <option key={scope} value={scope}>{formatServerScope(scope)}</option>
            ))}
          </select>
        </div>

        {/* Global Time Range Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--text-secondary)] whitespace-nowrap">Time Range:</label>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="px-2 py-1 text-sm border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
          >
            <option value="15m">Last 15 min</option>
            <option value="1h">Last 1 hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="custom">Custom range</option>
          </select>
        </div>

        {/* Global Search */}
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <label className="text-xs text-[var(--text-secondary)] whitespace-nowrap">Search:</label>
          <input
            type="text"
            placeholder="Server name, IP, Node, Pod..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm border border-[var(--border-color)] rounded-md bg-[var(--surface)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-sm font-medium">Live</span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="auto-refresh"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="auto-refresh" className="text-sm text-[var(--text-secondary)] whitespace-nowrap">
            Auto-refresh
          </label>
        </div>

        <div className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
          Updated: {currentTime ? currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }) : '--:--:--'}
        </div>

        <NotificationBell />
      </div>
    </header>
  );
}
