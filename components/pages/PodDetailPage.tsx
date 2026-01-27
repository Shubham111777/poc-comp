'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { KubernetesPod } from '@/types/infra';

// Mock data generator
function generateMockPodData(clusterId: string, nodeId: string, podId: string): KubernetesPod {
  const now = new Date();
  return {
    id: podId,
    name: podId,
    namespace: 'default',
    clusterId: clusterId,
    clusterName: 'prod-cluster-1',
    nodeId: nodeId,
    nodeName: nodeId,
    status: 'Running',
    restartCount: 3,
    cpuUsage: 45.2,
    memoryUsage: 68.5,
    createdAt: new Date(now.getTime() - 86400000),
    lastUpdated: now,
  };
}

export default function PodDetailPage() {
  const router = useRouter();
  const params = useParams();
  const clusterId = params.clusterId as string;
  const nodeId = params.nodeId as string;
  const podId = params.podId as string;
  const [activeTab, setActiveTab] = useState<'health' | 'logs' | 'events' | 'traces'>('health');
  const [loading, setLoading] = useState(true);
  const [pod, setPod] = useState<KubernetesPod | null>(null);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setPod(generateMockPodData(clusterId, nodeId, podId));
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [clusterId, nodeId, podId]);

  if (loading || !pod) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[var(--text-secondary)]">Loading pod details...</div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-[var(--background)]">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <button onClick={() => router.push('/')} className="hover:text-[var(--foreground)]">
            Overview
          </button>
          <span>›</span>
          <button
            onClick={() => router.push('/infrastructure/kubernetes')}
            className="hover:text-[var(--foreground)]"
          >
            Kubernetes
          </button>
          <span>›</span>
          <button
            onClick={() => router.push(`/infrastructure/kubernetes/${clusterId}`)}
            className="hover:text-[var(--foreground)]"
          >
            {pod.clusterName}
          </button>
          <span>›</span>
          <button
            onClick={() => router.push(`/infrastructure/kubernetes/${clusterId}/nodes/${nodeId}`)}
            className="hover:text-[var(--foreground)]"
          >
            {pod.nodeName}
          </button>
          <span>›</span>
          <span className="text-[var(--foreground)]">{pod.name}</span>
        </div>

        {/* Pod Header */}
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">
            {pod.name} | {pod.status} | {pod.namespace}
          </h1>
          <div className="grid grid-cols-4 gap-6 mt-4">
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Status</div>
              <div className={`text-xl font-bold ${
                pod.status === 'CrashLoopBackOff' ? 'text-red-600' :
                pod.status === 'Pending' ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {pod.status}
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Restart Count</div>
              <div className="text-xl font-bold">{pod.restartCount}</div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">CPU Usage</div>
              <div className="text-xl font-bold">{pod.cpuUsage.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Memory Usage</div>
              <div className="text-xl font-bold">{pod.memoryUsage.toFixed(1)}%</div>
            </div>
          </div>
          <div className="mt-4 text-sm text-[var(--text-secondary)]">
            Node: {pod.nodeName} | Cluster: {pod.clusterName}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-[var(--border-color)]">
          <nav className="flex gap-1">
            {(['health', 'logs', 'events', 'traces'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--foreground)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'health' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Pod Health</h3>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="text-sm text-[var(--text-secondary)] mb-1">Created</div>
                  <div className="text-[var(--foreground)]">{pod.createdAt.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="text-sm text-[var(--text-secondary)] mb-1">Last Updated</div>
                  <div className="text-[var(--foreground)]">{pod.lastUpdated.toLocaleString()}</div>
                </div>
                {pod.restartCount > 0 && (
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
                    <div className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Pod has restarted {pod.restartCount} time{pod.restartCount > 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Pod Logs</h3>
              <div className="text-center py-8 text-[var(--text-secondary)]">Pod logs will be displayed here</div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Pod Events</h3>
              <div className="text-center py-8 text-[var(--text-secondary)]">Pod events timeline will be displayed here</div>
            </div>
          )}

          {activeTab === 'traces' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Request Traces</h3>
              <div className="text-center py-8 text-[var(--text-secondary)]">
                Request path: Ingress → Service → Pod traces will be displayed here
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
