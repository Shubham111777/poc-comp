'use client';

import { useRouter } from 'next/navigation';
import { ServerStatusBreakdown as ServerStatusBreakdownType } from '@/types/infra';
import { Info } from 'lucide-react';

interface ServerStatusBreakdownProps {
  data: ServerStatusBreakdownType;
}

// Helper function to get display name for states
const getStateDisplayName = (state: string): string => {
  const displayNames: Record<string, string> = {
    'starting': 'Starting',
    'stopped': 'Stopped',
    'restarting': 'Restarting',
    'maintenance': 'Maintenance',
    'decommissioned': 'Decommissioned',
    'up': 'Up',
    'running': 'Running',
    'down': 'Down',
    'unreachable': 'Unreachable',
    'unknown': 'Unknown',
  };
  return displayNames[state.toLowerCase()] || state.toUpperCase();
};

export default function ServerStatusBreakdown({ data }: ServerStatusBreakdownProps) {
  const router = useRouter();

  const handleLifecycleClick = (state: string) => {
    router.push(`/infrastructure/servers?lifecycle=${state}`);
  };

  const handleReachabilityClick = (state: string) => {
    router.push(`/infrastructure/servers?reachability=${state}`);
  };

  return (
    <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base sm:text-lg font-semibold text-(--foreground)">Server Status Breakdown</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-(--text-secondary) hover:text-(--foreground) transition-colors"
          title="Detailed breakdown of server operational states (lifecycle and reachability)"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
      
      {/* Lifecycle States */}
      <div className="mb-6">
        <h3 className="text-xs sm:text-sm font-medium text-(--text-secondary) mb-3">Operational / Lifecycle</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
          {Object.entries(data.lifecycle).map(([state, count]) => {
            const isCritical = count > 0 && (state === 'stopped');
            return (
              <div
                key={state}
                className={`cursor-pointer p-3 sm:p-4 rounded-lg border text-center transition-colors min-w-0 ${
                  isCritical
                    ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/15'
                    : 'bg-(--surface-elevated) border-(--border-color) hover:bg-(--surface-highest)'
                }`}
                onClick={() => handleLifecycleClick(state.toUpperCase())}
              >
                <div className="text-[10px] sm:text-xs text-(--text-secondary) mb-1.5 truncate" title={getStateDisplayName(state)}>
                  {getStateDisplayName(state)}
                </div>
                <div className={`text-lg sm:text-xl font-bold ${
                  isCritical ? 'text-red-500' : 'text-(--foreground)'
                }`}>
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reachability States */}
      <div>
        <h3 className="text-xs sm:text-sm font-medium text-(--text-secondary) mb-3">Reachability</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
          {Object.entries(data.reachability).map(([state, count]) => {
            const isCritical = count > 0 && (state === 'down' || state === 'unreachable');
            return (
              <div
                key={state}
                className={`cursor-pointer p-3 sm:p-4 rounded-lg border text-center transition-colors min-w-0 ${
                  isCritical
                    ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/15'
                    : 'bg-(--surface-elevated) border-(--border-color) hover:bg-(--surface-highest)'
                }`}
                onClick={() => handleReachabilityClick(state.toUpperCase())}
              >
                <div className="text-[10px] sm:text-xs text-(--text-secondary) mb-1.5 truncate" title={getStateDisplayName(state)}>
                  {getStateDisplayName(state)}
                </div>
                <div className={`text-lg sm:text-xl font-bold ${
                  isCritical ? 'text-red-500' : 'text-(--foreground)'
                }`}>
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
