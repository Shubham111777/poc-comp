'use client';

import { useRouter } from 'next/navigation';
import { ServerStatusBreakdown as ServerStatusBreakdownType } from '@/types/infra';

interface ServerStatusBreakdownProps {
  data: ServerStatusBreakdownType;
}

export default function ServerStatusBreakdown({ data }: ServerStatusBreakdownProps) {
  const router = useRouter();

  const handleLifecycleClick = (state: string) => {
    router.push(`/infrastructure/servers?lifecycle=${state}`);
  };

  const handleReachabilityClick = (state: string) => {
    router.push(`/infrastructure/servers?reachability=${state}`);
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Server Status Breakdown</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Detailed breakdown of server operational states (lifecycle and reachability)"
        >
          ℹ️
        </button>
      </div>
      
      {/* Lifecycle States */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">Operational / Lifecycle</h3>
        <div className="grid grid-cols-5 gap-2">
          {Object.entries(data.lifecycle).map(([state, count]) => (
            <div
              key={state}
              className={`cursor-pointer p-3 rounded border text-center transition-colors ${
                count > 0 && (state === 'down' || state === 'stopped')
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30'
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-[var(--surface)] dark:hover:bg-gray-700'
              }`}
              onClick={() => handleLifecycleClick(state.toUpperCase())}
            >
              <div className="text-xs text-[var(--text-secondary)] mb-1">{state.toUpperCase()}</div>
              <div className={`text-lg font-bold ${
                count > 0 && (state === 'down' || state === 'stopped') ? 'text-red-600 dark:text-red-400' : 'text-[var(--foreground)]'
              }`}>
                {count}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reachability States */}
      <div>
        <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">Reachability</h3>
        <div className="grid grid-cols-5 gap-2">
          {Object.entries(data.reachability).map(([state, count]) => (
            <div
              key={state}
              className={`cursor-pointer p-3 rounded border text-center transition-colors ${
                count > 0 && (state === 'down' || state === 'unreachable')
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30'
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-[var(--surface)] dark:hover:bg-gray-700'
              }`}
              onClick={() => handleReachabilityClick(state.toUpperCase())}
            >
              <div className="text-xs text-[var(--text-secondary)] mb-1">{state.toUpperCase()}</div>
              <div className={`text-lg font-bold ${
                count > 0 && (state === 'down' || state === 'unreachable') ? 'text-red-600 dark:text-red-400' : 'text-[var(--foreground)]'
              }`}>
                {count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
