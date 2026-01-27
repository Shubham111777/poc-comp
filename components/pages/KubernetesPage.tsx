'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useInfra } from '../contexts/InfraContext';
import { KubernetesCluster, KubernetesPageData } from '@/types/infra';
import LineChart from '../charts/LineChart';

// Mock data generator
function generateMockKubernetesData(): KubernetesPageData {
  const now = new Date();
  
  const clusters: KubernetesCluster[] = [
    {
      id: 'cluster-1',
      name: 'prod-cluster-1',
      health: 'DEGRADED',
      zone: 'DC-MUMBAI',
      environment: 'PROD',
      nodeCount: 25,
      controlPlaneHealth: 'HEALTHY',
      apiServerLatency: 45,
      lastUpdated: now,
    },
    {
      id: 'cluster-2',
      name: 'prod-cluster-2',
      health: 'HEALTHY',
      zone: 'DC-BANGALORE',
      environment: 'PROD',
      nodeCount: 30,
      controlPlaneHealth: 'HEALTHY',
      apiServerLatency: 32,
      lastUpdated: now,
    },
    {
      id: 'cluster-3',
      name: 'uat-cluster-1',
      health: 'HEALTHY',
      zone: 'DC-MUMBAI',
      environment: 'UAT',
      nodeCount: 15,
      controlPlaneHealth: 'HEALTHY',
      apiServerLatency: 28,
      lastUpdated: now,
    },
  ];

  const summary = {
    clusters: {
      healthy: 2,
      degraded: 1,
      total: 3,
    },
    nodes: {
      total: 70,
      underPressure: {
        cpu: 5,
        memory: 8,
        disk: 3,
      },
      notReady: 2,
    },
    pods: {
      crashLoopBackOff: 3,
      highRestartCount: 12,
      total: 850,
    },
    podRestartsTrend: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
      count: Math.floor(Math.random() * 20) + 5,
    })),
  };

  return { clusters, summary };
}

export default function KubernetesPage() {
  const router = useRouter();
  const { zone, environment } = useInfra();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<KubernetesPageData | null>(null);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(generateMockKubernetesData());
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [zone, environment]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[var(--text-secondary)]">Loading Kubernetes data...</div>
      </div>
    );
  }

  const { clusters, summary } = data;
  const podRestartsData = summary.podRestartsTrend?.map((p) => ({
    timestamp: p.timestamp,
    value: p.count,
  })) || [];

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'CRITICAL':
        return 'bg-red-600';
      case 'DEGRADED':
        return 'bg-yellow-600';
      default:
        return 'bg-green-600';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 bg-[var(--background)]">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">Kubernetes</h1>
          <div className="text-sm text-[var(--text-secondary)]">
            Zone: {zone} | Environment: {environment}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cluster Health */}
          <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Cluster Health</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-green-600 dark:text-green-400">Healthy</span>
                <span className="text-xl font-bold">{summary.clusters.healthy}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-yellow-600 dark:text-yellow-400">Degraded</span>
                <span className="text-xl font-bold">{summary.clusters.degraded}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Total</span>
                <span className="text-xl font-bold">{summary.clusters.total}</span>
              </div>
            </div>
          </div>

          {/* Nodes */}
          <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Nodes</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Total</span>
                <span className="text-xl font-bold">{summary.nodes.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-orange-600 dark:text-orange-400">Under Pressure</span>
                <span className="text-xl font-bold">
                  {summary.nodes.underPressure.cpu + summary.nodes.underPressure.memory + summary.nodes.underPressure.disk}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-red-600 dark:text-red-400">NotReady</span>
                <span className="text-xl font-bold">{summary.nodes.notReady}</span>
              </div>
            </div>
          </div>

          {/* Pods */}
          <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Pods</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Total</span>
                <span className="text-xl font-bold">{summary.pods.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-red-600 dark:text-red-400">CrashLoopBackOff</span>
                <span className="text-xl font-bold">{summary.pods.crashLoopBackOff}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-yellow-600 dark:text-yellow-400">High Restarts</span>
                <span className="text-xl font-bold">{summary.pods.highRestartCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pod Restarts Trend */}
        {podRestartsData.length > 0 && (
          <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Pod Restarts Trend (Last 24h)</h3>
            <div className="h-64">
              <LineChart data={podRestartsData} height={256} color="#8b5cf6" showPoints={false} />
            </div>
          </div>
        )}

        {/* Clusters List */}
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg shadow-sm">
          <div className="p-6 border-b border-[var(--border-color)]">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Clusters</h2>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {clusters.map((cluster) => (
              <div
                key={cluster.id}
                className="p-6 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
                onClick={() => router.push(`/infrastructure/kubernetes/${cluster.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-[var(--foreground)]">{cluster.name}</h3>
                      <span className={`w-3 h-3 rounded-full ${getHealthColor(cluster.health)}`}></span>
                      <span className={`text-sm px-2 py-1 rounded ${
                        cluster.health === 'DEGRADED' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                        'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      }`}>
                        {cluster.health}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)] mb-2">
                      <span>{cluster.environment}</span>
                      <span>•</span>
                      <span>{cluster.zone}</span>
                      <span>•</span>
                      <span>{cluster.nodeCount} nodes</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-[var(--text-secondary)]">
                        Control Plane: <span className="text-green-600">{cluster.controlPlaneHealth}</span>
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        API Latency: <span className={cluster.apiServerLatency > 50 ? 'text-yellow-600' : 'text-green-600'}>
                          {cluster.apiServerLatency}ms
                        </span>
                      </span>
                    </div>
                  </div>
                  <button className="text-blue-600 dark:text-blue-400 hover:underline">
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
