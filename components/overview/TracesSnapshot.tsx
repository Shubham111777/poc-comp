'use client';

import { useRouter } from 'next/navigation';
import { TracesSnapshot as TracesSnapshotType } from '@/types/infra';
import LineChart from '../charts/LineChart';

interface TracesSnapshotProps {
  data: TracesSnapshotType;
}

export default function TracesSnapshot({ data }: TracesSnapshotProps) {
  const router = useRouter();

  const chartData = data.infraLatencyTrend?.map((point) => ({
    timestamp: point.timestamp,
    value: point.latency,
  })) || [];

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Traces Snapshot</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Distributed tracing insights showing latency trends and infrastructure hop delays"
        >
          ℹ️
        </button>
      </div>
      
      <div className="space-y-4">
        {data.latencyIncreaseDetected && (
          <div
            className="cursor-pointer p-4 rounded-lg border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors"
            onClick={() => router.push('/api?view=traces&filter=latency')}
          >
            <div className="text-sm text-yellow-600 dark:text-yellow-400 mb-2">⚠️ Latency Increase Detected</div>
            <div className="text-sm text-[var(--foreground)]">
              Node-level latency: {data.nodeLevelLatency.current}ms
              <span className={`ml-2 ${data.nodeLevelLatency.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                ({data.nodeLevelLatency.change > 0 ? '+' : ''}{data.nodeLevelLatency.change.toFixed(1)}%)
              </span>
            </div>
          </div>
        )}

        {data.ingressToPodDelays.detected && (
          <div
            className="cursor-pointer p-4 rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
            onClick={() => router.push('/api?view=traces&filter=ingress')}
          >
            <div className="text-sm text-orange-600 dark:text-orange-400 mb-1">Ingress → Node → Pod Delays</div>
            <div className="text-sm text-[var(--foreground)]">Affected nodes: {data.ingressToPodDelays.affectedNodes}</div>
          </div>
        )}

        {/* Latency Trend */}
        {chartData.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-[var(--text-secondary)] mb-2">Infra Latency Trend</div>
            <div className="h-24">
              <LineChart
                data={chartData}
                height={96}
                color="#3b82f6"
                showPoints={false}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
