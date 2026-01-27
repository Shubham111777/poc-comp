'use client';

import { useRouter } from 'next/navigation';
import { LogsSnapshot as LogsSnapshotType } from '@/types/infra';
import LineChart from '../charts/LineChart';

interface LogsSnapshotProps {
  data: LogsSnapshotType;
}

export default function LogsSnapshot({ data }: LogsSnapshotProps) {
  const router = useRouter();

  const chartData = data.errorRateTrend?.map((point) => ({
    timestamp: point.timestamp,
    value: point.errorRate,
  })) || [];

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Logs Snapshot</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Critical log patterns detected across infrastructure with error type breakdown"
        >
          ℹ️
        </button>
      </div>
      
      <div className="space-y-4">
        <div
          className="cursor-pointer p-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          onClick={() => router.push('/logs?severity=CRITICAL')}
        >
          <div className="text-sm text-red-600 dark:text-red-400 mb-1">Critical Log Patterns Detected</div>
          <div className="text-2xl font-bold text-red-700 dark:text-red-300">{data.criticalPatternsDetected}</div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">on {data.affectedServers} servers</div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
            <div className="text-xs text-orange-600 dark:text-orange-400 mb-1">OOM Errors</div>
            <div className="text-lg font-bold text-orange-700 dark:text-orange-300">{data.errorTypes.oom}</div>
          </div>
          <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
            <div className="text-xs text-yellow-600 dark:text-yellow-400 mb-1">Disk Errors</div>
            <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">{data.errorTypes.disk}</div>
          </div>
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <div className="text-xs text-red-600 dark:text-red-400 mb-1">Kernel Errors</div>
            <div className="text-lg font-bold text-red-700 dark:text-red-300">{data.errorTypes.kernel}</div>
          </div>
        </div>

        {/* Error Rate Trend */}
        {chartData.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-[var(--text-secondary)] mb-2">Log Error Rate Trend</div>
            <div className="h-24">
              <LineChart
                data={chartData}
                height={96}
                color="#ef4444"
                showPoints={false}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
