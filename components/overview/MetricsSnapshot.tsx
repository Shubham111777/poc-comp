'use client';

import { useRouter } from 'next/navigation';
import { MetricSnapshot } from '@/types/infra';
import LineChart from '../charts/LineChart';

interface MetricsSnapshotProps {
  data: MetricSnapshot[];
}

export default function MetricsSnapshot({ data }: MetricsSnapshotProps) {
  const router = useRouter();

  const getMetricColor = (metric: string) => {
    switch (metric) {
      case 'CPU':
        return '#3b82f6';
      case 'MEMORY':
        return '#10b981';
      case 'DISK':
        return '#f59e0b';
      case 'NETWORK':
        return '#8b5cf6';
      default:
        return '#6b7280';
    }
  };

  const handleChartClick = (metric: string) => {
    router.push(`/infrastructure/servers?view=performance&metric=${metric}`);
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Server Metrics Snapshot</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Real-time metrics for CPU, Memory, Disk, and Network utilization across all servers"
        >
          ℹ️
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.map((metric) => {
          const chartData = metric.trend.map((point) => ({
            timestamp: point.timestamp,
            value: point.avg,
          }));

          const isAboveThreshold = metric.currentValue > metric.threshold;

          return (
            <div
              key={metric.metric}
              className="cursor-pointer p-4 rounded-lg border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
              onClick={() => handleChartClick(metric.metric)}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-[var(--foreground)]">{metric.metric} Utilization</h3>
                <div className={`text-lg font-bold ${
                  isAboveThreshold ? 'text-red-600 dark:text-red-400' : 'text-[var(--foreground)]'
                }`}>
                  {metric.currentValue}%
                </div>
              </div>
              
              <div className="h-32 mb-3">
                <LineChart
                  data={chartData}
                  height={128}
                  color={getMetricColor(metric.metric)}
                  showPoints={false}
                />
              </div>

              <div className={`text-sm ${
                metric.serversAboveThreshold > 0 ? 'text-red-600 dark:text-red-400' : 'text-[var(--text-secondary)]'
              }`}>
                {metric.serversAboveThreshold} servers above {metric.threshold}% threshold
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
