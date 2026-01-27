'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { KubernetesNode, KubernetesPod } from '@/types/infra';
import LineChart from '../charts/LineChart';
import { useRCAPanel } from '../contexts/RCAPanelContext';
import RCAPanel from '../rca/RCAPanel';

// Mock data generator
function generateMockNodeData(clusterId: string, nodeId: string): {
  node: KubernetesNode;
  pods: KubernetesPod[];
  metrics: {
    cpu: Array<{ timestamp: Date; value: number }>;
    memory: Array<{ timestamp: Date; value: number }>;
    disk: Array<{ timestamp: Date; value: number }>;
  };
} {
  const now = new Date();
  const node: KubernetesNode = {
    id: nodeId,
    name: nodeId,
    clusterId: clusterId,
    clusterName: 'prod-cluster-1',
    health: 'DEGRADED',
    status: 'Ready',
    pressure: {
      cpu: true,
      memory: false,
      disk: false,
    },
    cpuUsage: 85,
    memoryUsage: 72,
    diskUsage: 68,
    podCount: 35,
    osImage: 'Ubuntu 22.04',
    kernelVersion: '5.15.0',
    lastUpdated: now,
  };

  const pods: KubernetesPod[] = Array.from({ length: 35 }, (_, i) => ({
    id: `pod-${i + 1}`,
    name: `pod-${i + 1}`,
    namespace: i % 3 === 0 ? 'default' : i % 3 === 1 ? 'production' : 'staging',
    clusterId: clusterId,
    clusterName: 'prod-cluster-1',
    nodeId: nodeId,
    nodeName: nodeId,
    status: i < 2 ? 'CrashLoopBackOff' : i < 5 ? 'Pending' : 'Running',
    restartCount: Math.floor(Math.random() * 10),
    cpuUsage: Math.random() * 100,
    memoryUsage: Math.random() * 100,
    createdAt: new Date(now.getTime() - Math.random() * 86400000),
    lastUpdated: now,
  }));

  const metrics = {
    cpu: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 75 + Math.random() * 20,
    })),
    memory: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 65 + Math.random() * 25,
    })),
    disk: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 60 + Math.random() * 20,
    })),
  };

  return { node, pods, metrics };
}

export default function NodeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const clusterId = params.clusterId as string;
  const nodeId = params.nodeId as string;
  const { rcaData, isVisible, showRCA, hideRCA } = useRCAPanel();
  const [activeTab, setActiveTab] = useState<'health' | 'performance' | 'pods' | 'logs' | 'events' | 'traces'>('health');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    node: KubernetesNode;
    pods: KubernetesPod[];
    metrics: any;
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(generateMockNodeData(clusterId, nodeId));
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [clusterId, nodeId]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[var(--text-secondary)]">Loading node details...</div>
      </div>
    );
  }

  const { node, pods, metrics } = data;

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
            {node.clusterName}
          </button>
          <span>›</span>
          <span className="text-[var(--foreground)]">{node.name}</span>
        </div>

        {/* Node Header */}
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">
            {node.name} | {node.status} | {node.clusterName}
          </h1>
          <div className="grid grid-cols-4 gap-6 mt-4">
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">CPU Usage</div>
              <div className={`text-xl font-bold ${node.cpuUsage > 80 ? 'text-red-600' : 'text-[var(--foreground)]'}`}>
                {node.cpuUsage.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Memory Usage</div>
              <div className={`text-xl font-bold ${node.memoryUsage > 85 ? 'text-red-600' : 'text-[var(--foreground)]'}`}>
                {node.memoryUsage.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Disk Usage</div>
              <div className={`text-xl font-bold ${node.diskUsage > 90 ? 'text-red-600' : 'text-[var(--foreground)]'}`}>
                {node.diskUsage.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Pods</div>
              <div className="text-xl font-bold">{node.podCount}</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-[var(--border-color)]">
          <nav className="flex gap-1">
            {(['health', 'performance', 'pods', 'logs', 'events', 'traces'] as const).map((tab) => (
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
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Node Health</h3>
              <div className="space-y-4">
                {(node.pressure.cpu || node.pressure.memory || node.pressure.disk) && (
                  <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded">
                    <div className="font-semibold text-orange-800 dark:text-orange-200 mb-2">Pressure Conditions</div>
                    <div className="space-y-1">
                      {node.pressure.cpu && <div className="text-sm">• CPU Pressure</div>}
                      {node.pressure.memory && <div className="text-sm">• Memory Pressure</div>}
                      {node.pressure.disk && <div className="text-sm">• Disk Pressure</div>}
                    </div>
                  </div>
                )}
                <div className="text-sm text-[var(--text-secondary)]">
                  OS: {node.osImage} | Kernel: {node.kernelVersion}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">CPU</h3>
                <div className="h-48">
                  <LineChart data={metrics.cpu.map((m: { timestamp: Date; value: number }) => ({ timestamp: m.timestamp, value: m.value }))} height={192} color="#3b82f6" showPoints={false} />
                </div>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Memory</h3>
                <div className="h-48">
                  <LineChart data={metrics.memory.map((m: { timestamp: Date; value: number }) => ({ timestamp: m.timestamp, value: m.value }))} height={192} color="#10b981" showPoints={false} />
                </div>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Disk</h3>
                <div className="h-48">
                  <LineChart data={metrics.disk.map((m: { timestamp: Date; value: number }) => ({ timestamp: m.timestamp, value: m.value }))} height={192} color="#f59e0b" showPoints={false} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pods' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg shadow-sm">
              <div className="p-6 border-b border-[var(--border-color)]">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">Pods on this Node</h3>
              </div>
              <div className="divide-y divide-[var(--border-color)]">
                {pods.map((pod) => {
                  const shouldShowRCA = pod.status === 'CrashLoopBackOff' || 
                                        pod.status === 'Failed' || 
                                        pod.status === 'Pending' ||
                                        pod.restartCount > 3;
                  
                  return (
                  <div
                    key={pod.id}
                    className="p-6 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer relative"
                    onClick={() => router.push(`/infrastructure/kubernetes/${clusterId}/nodes/${nodeId}/pods/${pod.id}`)}
                    onMouseEnter={() => {
                      if (shouldShowRCA && data) {
                        const podHealth = pod.status === 'CrashLoopBackOff' || pod.status === 'Failed' ? 'CRITICAL' : 
                                         pod.status === 'Pending' ? 'DEGRADED' : 'HEALTHY';
                        showRCA('POD', pod.id, pod.name, podHealth === 'CRITICAL' ? 'CRITICAL' : 'DEGRADED', {
                          clusterId: clusterId,
                          clusterName: 'Production Cluster 1',
                          nodeId: nodeId,
                          nodeName: data.node.name,
                        });
                      }
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-[var(--foreground)]">{pod.name}</h4>
                          <span className={`text-xs px-2 py-1 rounded ${
                            pod.status === 'CrashLoopBackOff' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                            pod.status === 'Pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                            'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          }`}>
                            {pod.status}
                          </span>
                          <span className="text-xs text-[var(--text-secondary)]">{pod.namespace}</span>
                        </div>
                        <div className="text-sm text-[var(--text-secondary)]">
                          Restarts: {pod.restartCount} | CPU: {pod.cpuUsage.toFixed(1)}% | Memory: {pod.memoryUsage.toFixed(1)}%
                        </div>
                      </div>
                      <button className="text-blue-600 dark:text-blue-400 hover:underline">
                        View →
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Node Logs</h3>
              <div className="text-center py-8 text-[var(--text-secondary)]">Logs will be displayed here</div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Node Events</h3>
              <div className="text-center py-8 text-[var(--text-secondary)]">Events timeline will be displayed here</div>
            </div>
          )}

          {activeTab === 'traces' && (
            <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Infrastructure Traces</h3>
              <div className="text-center py-8 text-[var(--text-secondary)]">Traces will be displayed here</div>
            </div>
          )}
        </div>
      </div>

      {/* RCA Panel - Stays open until explicitly closed */}
      {isVisible && rcaData && (
        <div className="fixed inset-0 z-40 pointer-events-none">
          <div className="pointer-events-auto">
            <RCAPanel data={rcaData} onClose={hideRCA} />
          </div>
        </div>
      )}
    </div>
  );
}
