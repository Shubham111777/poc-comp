'use client';

import { LogAnalytics } from '@/types/logs';
import LineChart from '../charts/LineChart';

interface LogsAnalyticsProps {
  analytics: LogAnalytics;
}

export default function LogsAnalytics({ analytics }: LogsAnalyticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Error Count Trend */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Error Count Trend</h3>
        <div className="h-32">
          <LineChart
            data={analytics.errorCountTrend.map((point) => ({
              timestamp: point.timestamp,
              value: point.count,
            }))}
            height={128}
            color="#ef4444"
            showPoints={false}
          />
        </div>
      </div>

      {/* Top Error Types */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Top Error Types</h3>
        <div className="space-y-2">
          {analytics.topErrorTypes.slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-xs text-[var(--foreground)]">{item.type}</span>
                <span className="text-xs font-semibold text-[var(--status-critical)]">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Affected Servers */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Top Affected Servers</h3>
        <div className="space-y-2">
          {analytics.topAffectedServers.slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-xs text-[var(--foreground)] truncate">{item.server}</span>
                <span className="text-xs font-semibold text-[var(--status-degraded)]">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
