'use client';

import { useRouter } from 'next/navigation';
import { ServerHealthSummary as ServerHealthSummaryType } from '@/types/infra';
import { useRCAPanel } from '../contexts/RCAPanelContext';

interface ServerHealthSummaryProps {
  data: ServerHealthSummaryType;
}

export default function ServerHealthSummary({ data }: ServerHealthSummaryProps) {
  const router = useRouter();
  const { rcaData, isVisible, showRCA, hideRCA } = useRCAPanel();

  const handleClick = (status: 'healthy' | 'degraded' | 'critical') => {
    router.push(`/infrastructure/servers?health=${status.toUpperCase()}`);
  };

  const handleHover = (status: 'degraded' | 'critical') => {
    if (status === 'critical' && data.critical > 0) {
      showRCA('SERVER', 'server-critical-example', `Critical Server (${data.critical} affected)`, 'CRITICAL');
    } else if (status === 'degraded' && data.degraded > 0) {
      showRCA('SERVER', 'server-degraded-example', `Degraded Server (${data.degraded} affected)`, 'DEGRADED');
    }
  };

  const handleInfoClick = (status: 'degraded' | 'critical') => {
    handleHover(status);
  };

  return (
    <>
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Server Health Summary</h2>
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
            title="Breakdown of servers by health status (Healthy, Degraded, Critical). Hover over Degraded or Critical to see root cause analysis."
          >
            ℹ️
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div
            className="cursor-pointer p-4 rounded-lg bg-green-900/20 border border-green-800/50 hover:bg-green-900/30 transition-colors"
            onClick={() => handleClick('healthy')}
          >
            <div className="text-sm text-[var(--status-healthy)] mb-1">Healthy</div>
            <div className="text-3xl font-bold text-[var(--status-healthy)]">{data.healthy}</div>
          </div>
          {(data.degraded > 0 || data.critical > 0) && (
            <>
              <div
                className="cursor-pointer p-4 rounded-lg bg-yellow-900/20 border border-yellow-800/50 hover:bg-yellow-900/30 transition-colors relative"
                onClick={() => handleClick('degraded')}
                onMouseEnter={() => {
                  if (data.degraded > 0) {
                    handleHover('degraded');
                  }
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm text-[var(--status-degraded)]">Degraded</div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleInfoClick('degraded');
                    }}
                    className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                    title="Show Root Cause Analysis for degraded servers"
                  >
                    ℹ️
                  </button>
                </div>
                <div className="text-3xl font-bold text-[var(--status-degraded)]">{data.degraded}</div>
              </div>
              <div
                className="cursor-pointer p-4 rounded-lg bg-red-900/20 border border-red-800/50 hover:bg-red-900/30 transition-colors relative"
                onClick={() => handleClick('critical')}
                onMouseEnter={() => {
                  if (data.critical > 0) {
                    handleHover('critical');
                  }
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm text-[var(--status-critical)]">Critical</div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleInfoClick('critical');
                    }}
                    className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                    title="Show Root Cause Analysis for critical servers"
                  >
                    ℹ️
                  </button>
                </div>
                <div className="text-3xl font-bold text-[var(--status-critical)]">{data.critical}</div>
              </div>
            </>
          )}
        </div>
        <div className="mt-4 text-sm text-[var(--text-secondary)] text-center">
          Total: {data.total} servers
        </div>
      </div>

    </>
  );
}
