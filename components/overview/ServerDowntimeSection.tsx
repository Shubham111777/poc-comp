'use client';

import { useRouter } from 'next/navigation';
import { ServerDowntime } from '@/types/infra';
import LineChart from '../charts/LineChart';

interface ServerDowntimeSectionProps {
  data: ServerDowntime;
}

export default function ServerDowntimeSection({ data }: ServerDowntimeSectionProps) {
  const router = useRouter();

  const chartData = data.trend.map((point) => ({
    timestamp: point.timestamp,
    value: point.downtimeCount,
  }));

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Server Downtime</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Current server downtime status and historical trends"
        >
          ℹ️
        </button>
      </div>
      
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div
            className="cursor-pointer p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            onClick={() => router.push('/infrastructure/servers?status=DOWN&sort=downtime')}
          >
            <div className="text-sm text-red-600 dark:text-red-400 mb-1">Currently Down</div>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">{data.currentlyDown}</div>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="text-sm text-[var(--text-secondary)] mb-1">Longest Downtime</div>
            <div className="text-lg font-semibold text-[var(--foreground)]">
              {data.longestOngoingDowntime ? (
                <>
                  <div>{data.longestOngoingDowntime.duration}</div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1">
                    {data.longestOngoingDowntime.serverName}
                  </div>
                </>
              ) : (
                <span className="text-green-600">None</span>
              )}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="text-sm text-[var(--text-secondary)] mb-1">Total Today</div>
            <div className="text-2xl font-bold text-[var(--foreground)]">{data.totalDowntimeToday}</div>
          </div>
        </div>

        {/* Sparkline Chart */}
        {chartData.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-[var(--text-secondary)] mb-2">Downtime Trend (Last 24h)</div>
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
