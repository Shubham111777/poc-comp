'use client';

import { useRouter } from 'next/navigation';
import { CapacityRisk as CapacityRiskType } from '@/types/infra';
import LineChart from '../charts/LineChart';

interface CapacityRiskProps {
  data: CapacityRiskType;
}

export default function CapacityRisk({ data }: CapacityRiskProps) {
  const router = useRouter();

  const getRiskColor = (riskLevel: string | null) => {
    if (!riskLevel) return 'text-[var(--foreground-secondary)]';
    switch (riskLevel) {
      case 'HIGH':
        return 'text-red-600 dark:text-red-400';
      case 'MEDIUM':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'LOW':
        return 'text-green-600 dark:text-green-400';
      default:
        return 'text-[var(--foreground-secondary)]';
    }
  };

  const chartData = data.capacityTrend?.map((point) => ({
    timestamp: point.timestamp,
    value: Math.max(point.disk, point.memory, point.cpu),
  })) || [];

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Capacity & Risk</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Capacity forecasts and risk assessments for disk, memory, and CPU resources"
        >
          ℹ️
        </button>
      </div>
      
      <div className="space-y-4">
        {/* Disk Exhaustion */}
        {data.diskExhaustion && (
          <div
            className="cursor-pointer p-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            onClick={() => router.push('/operations/capacity?risk=disk')}
          >
            <div className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">
              ⚠️ Disk Exhaustion Forecast
            </div>
            <div className="text-sm text-[var(--foreground)]">
              &lt; {data.diskExhaustion.forecastDays} days on {data.diskExhaustion.affectedServers} servers
            </div>
          </div>
        )}

        {/* Memory Saturation */}
        {data.memorySaturation && (
          <div
            className={`cursor-pointer p-4 rounded-lg border transition-colors ${
              data.memorySaturation.riskLevel === 'HIGH'
                ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30'
                : data.memorySaturation.riskLevel === 'MEDIUM'
                ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-[var(--surface)] dark:hover:bg-gray-700'
            }`}
            onClick={() => router.push('/operations/capacity?risk=memory')}
          >
            <div className={`text-sm font-medium mb-1 ${getRiskColor(data.memorySaturation.riskLevel)}`}>
              Memory Saturation Risk: {data.memorySaturation.riskLevel}
            </div>
            <div className="text-sm text-[var(--foreground)]">
              {data.memorySaturation.affectedServers} servers at risk
            </div>
          </div>
        )}

        {/* CPU Capacity */}
        {data.cpuCapacity && (
          <div
            className={`cursor-pointer p-4 rounded-lg border transition-colors ${
              data.cpuCapacity.riskLevel === 'HIGH'
                ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30'
                : data.cpuCapacity.riskLevel === 'MEDIUM'
                ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-[var(--surface)] dark:hover:bg-gray-700'
            }`}
            onClick={() => router.push('/operations/capacity?risk=cpu')}
          >
            <div className={`text-sm font-medium mb-1 ${getRiskColor(data.cpuCapacity.riskLevel)}`}>
              CPU Capacity Risk: {data.cpuCapacity.riskLevel}
            </div>
            <div className="text-sm text-[var(--foreground)]">
              Forecast: {data.cpuCapacity.forecastDays} days
            </div>
          </div>
        )}

        {/* Capacity Trend */}
        {chartData.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-[var(--text-secondary)] mb-2">Capacity Trend (30 days)</div>
            <div className="h-32">
              <LineChart
                data={chartData}
                height={128}
                color="#f59e0b"
                showPoints={false}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
