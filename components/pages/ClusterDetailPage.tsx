'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { KubernetesCluster, KubernetesNode } from '@/types/infra';
import { useRCAPanel } from '../contexts/RCAPanelContext';
import RCAPanel from '../rca/RCAPanel';
import { ChevronRight, ArrowRight } from 'lucide-react';

// Mock data generator
function generateMockClusterData(clusterId: string): {
  cluster: KubernetesCluster;
  nodes: KubernetesNode[];
} {
  const now = new Date();
  const cluster: KubernetesCluster = {
    id: clusterId,
    name: clusterId.replace('cluster-', 'cluster-'),
    health: 'DEGRADED',
    zone: 'DC-MUMBAI',
    environment: 'PROD',
    nodeCount: 25,
    controlPlaneHealth: 'HEALTHY',
    apiServerLatency: 45,
    lastUpdated: now,
  };

  const nodes: KubernetesNode[] = Array.from({ length: 25 }, (_, i) => ({
    id: `node-${i + 1}`,
    name: `node-${i + 1}`,
    clusterId: clusterId,
    clusterName: cluster.name,
    health: i < 2 ? 'CRITICAL' : i < 5 ? 'DEGRADED' : 'HEALTHY',
    status: i < 2 ? 'NotReady' : 'Ready',
    pressure: {
      cpu: i < 3,
      memory: i >= 3 && i < 6,
      disk: i >= 6 && i < 8,
    },
    cpuUsage: 60 + Math.random() * 30,
    memoryUsage: 65 + Math.random() * 25,
    diskUsage: 70 + Math.random() * 20,
    podCount: Math.floor(Math.random() * 50) + 10,
    osImage: 'Ubuntu 22.04',
    kernelVersion: '5.15.0',
    lastUpdated: now,
  }));

  return { cluster, nodes };
}

export default function ClusterDetailPage() {
  const router = useRouter();
  const params = useParams();
  const clusterId = params.clusterId as string;
  const { rcaData, isVisible, showRCA, hideRCA } = useRCAPanel();
  const [activeTab, setActiveTab] = useState<'overview' | 'nodes' | 'events' | 'changes'>('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ cluster: KubernetesCluster; nodes: KubernetesNode[] } | null>(null);

  useEffect(() => {
    // Reset data when clusterId changes to show loading state
    // Use queueMicrotask to defer setState and avoid synchronous setState in effect
    queueMicrotask(() => {
      setData(null);
      setLoading(true);
    });
    
    const timer = setTimeout(() => {
      setData(generateMockClusterData(clusterId));
      setLoading(false);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [clusterId]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-(--text-secondary)">Loading cluster details...</div>
      </div>
    );
  }

  const { cluster, nodes } = data;
  const getHealthColor = (health: string) => {
    switch (health) {
      case 'CRITICAL':
        return 'text-red-500';
      case 'DEGRADED':
        return 'text-yellow-500';
      default:
        return 'text-green-500';
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-(--background)">
      <div className="max-w-[1800px] mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-(--text-secondary) flex-wrap">
          <button 
            onClick={() => router.push('/')} 
            className="hover:text-(--foreground) transition-colors"
          >
            Overview
          </button>
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
          <button
            onClick={() => router.push('/infrastructure/kubernetes')}
            className="hover:text-(--foreground) transition-colors"
          >
            Kubernetes
          </button>
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
          <span className="text-(--foreground) truncate">{cluster.name}</span>
        </div>

        {/* Cluster Header */}
        <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 sm:p-6 shadow-sm">
          <h1 className="text-xl sm:text-2xl font-bold text-(--foreground) mb-3 sm:mb-4">
            <span className="block sm:inline">Cluster: {cluster.name}</span>
            <span className="hidden sm:inline"> | </span>
            <span className="block sm:inline mt-1 sm:mt-0">
              Health: <span className={getHealthColor(cluster.health)}>{cluster.health}</span>
            </span>
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
              <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">Node Count</div>
              <div className="text-2xl sm:text-3xl font-bold text-(--foreground)">{cluster.nodeCount}</div>
            </div>
            <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
              <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">Control Plane</div>
              <div className={`text-2xl sm:text-3xl font-bold ${getHealthColor(cluster.controlPlaneHealth)}`}>
                {cluster.controlPlaneHealth}
              </div>
            </div>
            <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
              <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">API Server Latency</div>
              <div className={`text-2xl sm:text-3xl font-bold ${cluster.apiServerLatency > 50 ? 'text-yellow-500' : 'text-green-500'}`}>
                {cluster.apiServerLatency}ms
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-(--border-color) overflow-x-auto">
          <nav className="flex gap-1 min-w-max sm:min-w-0">
            {(['overview', 'nodes', 'events', 'changes'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors capitalize whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-500'
                    : 'border-transparent text-(--text-secondary) hover:text-(--foreground)'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-4 sm:mt-6">
          {activeTab === 'overview' && (
            <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-(--foreground)">Cluster Overview</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
                  <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">Total Nodes</div>
                  <div className="text-xl sm:text-2xl font-bold text-(--foreground)">{cluster.nodeCount}</div>
                </div>
                <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
                  <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">Ready Nodes</div>
                  <div className="text-xl sm:text-2xl font-bold text-green-500">
                    {nodes.filter((n) => n.status === 'Ready').length}
                  </div>
                </div>
                <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
                  <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">NotReady Nodes</div>
                  <div className="text-xl sm:text-2xl font-bold text-red-500">
                    {nodes.filter((n) => n.status === 'NotReady').length}
                  </div>
                </div>
                <div className="p-3 sm:p-4 bg-(--surface-elevated) rounded-lg border border-(--border-color)">
                  <div className="text-xs sm:text-sm text-(--text-secondary) mb-1">Nodes Under Pressure</div>
                  <div className="text-xl sm:text-2xl font-bold text-orange-500">
                    {nodes.filter((n) => n.pressure.cpu || n.pressure.memory || n.pressure.disk).length}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'nodes' && (
            <div className="bg-(--surface) border border-(--border-color) rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-(--border-color) bg-(--surface-elevated)">
                <h3 className="text-base sm:text-lg font-semibold text-(--foreground)">Nodes</h3>
              </div>
              <div className="divide-y divide-(--border-color)">
                {nodes.map((node) => {
                  const shouldShowRCA = node.health === 'CRITICAL' || node.health === 'DEGRADED' || 
                                        node.status === 'NotReady' || 
                                        (node.pressure && (node.pressure.cpu || node.pressure.memory || node.pressure.disk));
                  
                  return (
                  <div
                    key={node.id}
                    className="p-4 sm:p-6 hover:bg-(--surface-elevated) transition-colors cursor-pointer relative"
                    onClick={() => router.push(`/infrastructure/kubernetes/${clusterId}/nodes/${node.id}`)}
                    onMouseEnter={() => {
                      if (shouldShowRCA && data) {
                        showRCA('NODE', node.id, node.name, node.health === 'CRITICAL' ? 'CRITICAL' : 'DEGRADED', {
                          clusterId: clusterId,
                          clusterName: data.cluster.name,
                        });
                      }
                    }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
                          <h4 className="text-base sm:text-lg font-semibold text-(--foreground) truncate">{node.name}</h4>
                          <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shrink-0 ${
                            node.health === 'CRITICAL' ? 'bg-red-500' :
                            node.health === 'DEGRADED' ? 'bg-yellow-500' : 'bg-green-500'
                          }`}></span>
                          <span className={`text-xs sm:text-sm px-2 py-1 rounded ${
                            node.status === 'NotReady' 
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                              : 'bg-green-500/20 text-green-400 border border-green-500/30'
                          }`}>
                            {node.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
                          <div>
                            <span className="text-(--text-secondary)">CPU: </span>
                            <span className={node.cpuUsage > 80 ? 'text-red-500 font-medium' : 'text-(--foreground)'}>
                              {node.cpuUsage.toFixed(1)}%
                            </span>
                          </div>
                          <div>
                            <span className="text-(--text-secondary)">Memory: </span>
                            <span className={node.memoryUsage > 85 ? 'text-red-500 font-medium' : 'text-(--foreground)'}>
                              {node.memoryUsage.toFixed(1)}%
                            </span>
                          </div>
                          <div>
                            <span className="text-(--text-secondary)">Disk: </span>
                            <span className={node.diskUsage > 90 ? 'text-red-500 font-medium' : 'text-(--foreground)'}>
                              {node.diskUsage.toFixed(1)}%
                            </span>
                          </div>
                          <div>
                            <span className="text-(--text-secondary)">Pods: </span>
                            <span className="text-(--foreground) font-medium">{node.podCount}</span>
                          </div>
                        </div>
                        {(node.pressure.cpu || node.pressure.memory || node.pressure.disk) && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {node.pressure.cpu && (
                              <span className="text-xs px-2 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded">
                                CPU Pressure
                              </span>
                            )}
                            {node.pressure.memory && (
                              <span className="text-xs px-2 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded">
                                Memory Pressure
                              </span>
                            )}
                            {node.pressure.disk && (
                              <span className="text-xs px-2 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded">
                                Disk Pressure
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <button className="flex items-center gap-1 text-blue-500 hover:text-blue-400 hover:underline self-start sm:self-auto transition-colors">
                        <span className="text-xs sm:text-sm">View Details</span>
                        <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-(--foreground)">Cluster Events</h3>
              <div className="text-center py-12 sm:py-16 text-(--text-secondary)">
                <p className="text-sm sm:text-base">Events timeline will be displayed here</p>
              </div>
            </div>
          )}

          {activeTab === 'changes' && (
            <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-(--foreground)">Recent Changes</h3>
              <div className="text-center py-12 sm:py-16 text-(--text-secondary)">
                <p className="text-sm sm:text-base">Changes timeline will be displayed here</p>
              </div>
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
