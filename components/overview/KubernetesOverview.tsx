'use client';

import { useRouter } from 'next/navigation';
import { KubernetesOverview as KubernetesOverviewType } from '@/types/infra';
import LineChart from '../charts/LineChart';
import { useRCAPanel } from '../contexts/RCAPanelContext';

interface KubernetesOverviewProps {
  data: KubernetesOverviewType;
}

export default function KubernetesOverview({ data }: KubernetesOverviewProps) {
  const router = useRouter();
  const { rcaData, isVisible, showRCA, hideRCA } = useRCAPanel();

  const chartData = data.podRestartsTrend?.map((point) => ({
    timestamp: point.timestamp,
    value: point.count,
  })) || [];

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Kubernetes Overview</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          title="Overview of Kubernetes clusters, nodes, and pods with health status and pressure indicators"
        >
          ℹ️
        </button>
      </div>
      
      <div className="space-y-4">
        {/* Clusters */}
        <div
          className="cursor-pointer p-4 rounded-lg border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
          onClick={() => router.push('/infrastructure/kubernetes')}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--text-secondary)]">Clusters</span>
            <span className="text-sm font-medium text-[var(--foreground)]">Total: {data.clusters.total}</span>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="text-xs text-[var(--status-healthy)] mb-1">Healthy</div>
              <div className="text-xl font-bold text-[var(--status-healthy)]">{data.clusters.healthy}</div>
            </div>
            <div className="flex-1">
              <div className="text-xs text-[var(--status-degraded)] mb-1">Degraded</div>
              <div className="text-xl font-bold text-[var(--status-degraded)]">{data.clusters.degraded}</div>
            </div>
          </div>
        </div>

        {/* Nodes */}
        <div
          className="cursor-pointer p-4 rounded-lg border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors relative"
          onClick={() => router.push('/infrastructure/kubernetes?view=nodes')}
          onMouseEnter={() => {
            if (data.nodes.notReady > 0 || data.nodes.underPressure.disk > 0) {
              showRCA('NODE', 'node-example', `Node Issues (${data.nodes.notReady + data.nodes.underPressure.disk} affected)`, 'CRITICAL', {
                clusterId: 'prod-cluster-1',
                clusterName: 'Production Cluster 1',
              });
            }
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--text-secondary)]">Nodes</span>
            <span className="text-sm font-medium text-[var(--foreground)]">Total: {data.nodes.total}</span>
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">CPU Pressure</div>
              <div className="text-lg font-bold text-orange-600">{data.nodes.underPressure.cpu}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Memory Pressure</div>
              <div className="text-lg font-bold text-orange-600">{data.nodes.underPressure.memory}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Disk Pressure</div>
              <div className="text-lg font-bold text-orange-600">{data.nodes.underPressure.disk}</div>
            </div>
            <div>
              <div className="text-xs text-red-600 dark:text-red-400 mb-1">NotReady</div>
              <div className="text-lg font-bold text-red-600 dark:text-red-400">{data.nodes.notReady}</div>
            </div>
          </div>
        </div>

        {/* Pods */}
        <div
          className="cursor-pointer p-4 rounded-lg border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors relative"
          onClick={() => router.push('/infrastructure/kubernetes?view=pods')}
          onMouseEnter={() => {
            if (data.pods.crashLoopBackOff > 0 || data.pods.highRestartCount > 0) {
              showRCA('POD', 'pod-example', `Pod Issues (${data.pods.crashLoopBackOff + data.pods.highRestartCount} affected)`, 'CRITICAL', {
                clusterId: 'prod-cluster-1',
                clusterName: 'Production Cluster 1',
                nodeId: 'node-07',
                nodeName: 'node-07',
              });
            }
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--text-secondary)]">Pods</span>
            <span className="text-sm font-medium text-[var(--foreground)]">Total: {data.pods.total}</span>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="text-xs text-red-600 dark:text-red-400 mb-1">CrashLoopBackOff</div>
              <div className="text-xl font-bold text-red-600 dark:text-red-400">{data.pods.crashLoopBackOff}</div>
            </div>
            <div className="flex-1">
              <div className="text-xs text-yellow-600 dark:text-yellow-400 mb-1">High Restarts</div>
              <div className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{data.pods.highRestartCount}</div>
            </div>
          </div>
        </div>

        {/* Pod Restarts Trend */}
        {chartData.length > 0 && (
          <div className="mt-4">
            <div className="text-xs text-[var(--text-secondary)] mb-2">Pod Restarts Trend (Last 24h)</div>
            <div className="h-24">
              <LineChart
                data={chartData}
                height={96}
                color="#8b5cf6"
                showPoints={false}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
