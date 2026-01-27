'use client';

import { TraceAnalytics } from '@/types/traces';
import LineChart from '../charts/LineChart';

interface TracesAnalyticsProps {
  analytics: TraceAnalytics;
}

export default function TracesAnalytics({ analytics }: TracesAnalyticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Latency Distribution */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Latency Distribution</h3>
        <div className="space-y-2">
          {analytics.latencyDistribution.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-xs text-[var(--foreground)]">{item.range}</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${(item.count / Math.max(...analytics.latencyDistribution.map(i => i.count))) * 100}%` }}
                  ></div>
                </div>
                <span className="text-xs font-semibold text-[var(--foreground)] w-8 text-right">{item.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Slow Components */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Top Slow Components</h3>
        <div className="space-y-2">
          {analytics.topSlowComponents.slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-xs text-[var(--foreground)]">{item.component}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-secondary)]">{item.avgLatency}ms avg</span>
                <span className="text-xs font-semibold text-[var(--status-degraded)]">({item.count})</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Error Rate Trend */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Error Rate Trend</h3>
        <div className="h-32">
          <LineChart
            data={analytics.errorRateTrend.map((point) => ({
              timestamp: point.timestamp,
              value: point.errorRate,
            }))}
            height={128}
            color="#ef4444"
            showPoints={false}
          />
        </div>
      </div>
    </div>
  );
}
