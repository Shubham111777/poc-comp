'use client';

import { useRouter } from 'next/navigation';
import { OverallInfraHealth } from '@/types/infra';

interface OverallHealthStripProps {
  data: OverallInfraHealth;
}

export default function OverallHealthStrip({ data }: OverallHealthStripProps) {
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'HEALTHY':
        return 'bg-(--status-healthy)';
      case 'DEGRADED':
        return 'bg-(--status-degraded)';
      case 'CRITICAL':
        return 'bg-(--status-critical)';
      default:
        return 'bg-(--status-unknown)';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'HEALTHY':
        return 'text-(--status-healthy)';
      case 'DEGRADED':
        return 'text-(--status-degraded)';
      case 'CRITICAL':
        return 'text-(--status-critical)';
      default:
        return 'text-(--status-unknown)';
    }
  };

  const getDataHealthColor = (status: string) => {
    switch (status) {
      case 'OK':
        return 'text-(--status-healthy)';
      case 'DELAYED':
        return 'text-(--status-degraded)';
      case 'DEGRADED':
        return 'text-(--status-critical)';
      default:
        return 'text-(--status-unknown)';
    }
  };

  return (
    <div className="bg-(--surface) border border-(--border-color) rounded-lg p-6 shadow-sm">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {/* Overall Infra Health */}
        <div
          className="cursor-pointer hover:bg-(--surface-elevated) p-4 rounded-lg transition-colors relative"
          onClick={() => router.push('/infrastructure/servers')}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Overall Infra Health</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Overall health status of all infrastructure components"
            >
              ℹ️
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(data.status)}`}></div>
            <span className={`text-xl font-bold ${getStatusTextColor(data.status)}`}>
              {data.status}
            </span>
          </div>
        </div>

        {/* Active Critical Issues */}
        <div
          className="cursor-pointer hover:bg-(--surface-elevated) p-4 rounded-lg transition-colors relative"
          onClick={() => router.push('/infrastructure/servers?filter=critical')}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Active Critical Issues</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Number of servers currently in critical state requiring immediate attention"
            >
              ℹ️
            </button>
          </div>
          <div className="text-2xl font-bold text-(--status-critical)">{data.activeCriticalIssues}</div>
        </div>

        {/* Production Impact */}
        <div
          className="cursor-pointer hover:bg-(--surface-elevated) p-4 rounded-lg transition-colors relative"
          onClick={() => router.push('/operations/incidents')}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Production Impact</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Indicates if any critical issues are affecting production services"
            >
              ℹ️
            </button>
          </div>
          <div className={`text-xl font-bold ${data.productionImpact ? 'text-(--status-critical)' : 'text-(--status-healthy)'}`}>
            {data.productionImpact ? 'YES' : 'NO'}
          </div>
        </div>

        {/* Active Incidents */}
        <div
          className="cursor-pointer hover:bg-(--surface-elevated) p-4 rounded-lg transition-colors relative"
          onClick={() => router.push('/operations/incidents')}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Active Incidents</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Number of active incidents currently being tracked and managed"
            >
              ℹ️
            </button>
          </div>
          <div className="text-2xl font-bold text-(--status-degraded)">{data.activeIncidents}</div>
        </div>

        {/* Platform Data Health - Metrics */}
        <div className="p-4 relative">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Metrics</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Platform metrics collection health status and delay"
            >
              ℹ️
            </button>
          </div>
          <div className={`text-sm font-bold ${getDataHealthColor(data.platformDataHealth.metrics)}`}>
            {data.platformDataHealth.metrics}
            {data.platformDataHealth.metricsDelayMinutes && (
              <span className="text-xs ml-1">({data.platformDataHealth.metricsDelayMinutes}m)</span>
            )}
          </div>
        </div>

        {/* Platform Data Health - Logs */}
        <div className="p-4 relative">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Logs</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Platform log collection health status and delay"
            >
              ℹ️
            </button>
          </div>
          <div className={`text-sm font-bold ${getDataHealthColor(data.platformDataHealth.logs)}`}>
            {data.platformDataHealth.logs}
            {data.platformDataHealth.logsDelayMinutes && (
              <span className="text-xs ml-1">({data.platformDataHealth.logsDelayMinutes}m)</span>
            )}
          </div>
        </div>

        {/* Last Updated */}
        <div className="p-4 relative">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-(--text-secondary)">Last Updated</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="text-xs text-(--foreground-secondary) hover:text-(--foreground)"
              title="Timestamp of the last data refresh"
            >
              ℹ️
            </button>
          </div>
          <div className="text-sm font-medium text-(--foreground)">
            {data.lastUpdated.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
