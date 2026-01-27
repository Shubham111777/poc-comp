'use client';

import { useRouter } from 'next/navigation';
import { RCAData } from '@/types/rca';

interface RCAPanelProps {
  data: RCAData | null;
  onClose: () => void;
}

export default function RCAPanel({ data, onClose }: RCAPanelProps) {
  const router = useRouter();

  if (!data) return null;

  const handleViewLogs = () => {
    const params = new URLSearchParams();
    if (data.serverId) params.set('server', data.serverId);
    if (data.nodeId) params.set('node', data.nodeId);
    if (data.podId) params.set('pod', data.podId);
    params.set('severity', 'ERROR');
    params.set('timeRange', '1h');
    router.push(`/logs?${params.toString()}`);
    onClose();
  };

  const handleViewDetails = () => {
    if (data.serverId) {
      router.push(`/infrastructure/servers/${data.serverId}`);
    } else if (data.nodeId && data.clusterId) {
      router.push(`/infrastructure/kubernetes/${data.clusterId}/nodes/${data.nodeId}`);
    } else if (data.podId && data.nodeId && data.clusterId) {
      router.push(`/infrastructure/kubernetes/${data.clusterId}/nodes/${data.nodeId}/pods/${data.podId}`);
    }
    onClose();
  };

  return (
    <div
      className="fixed right-0 top-0 h-full w-96 bg-[var(--surface-elevated)] border-l border-[var(--border-color-strong)] shadow-2xl z-50 overflow-y-auto animate-slide-in-right"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 pb-4 border-b border-[var(--border-color)]">
          <div className="flex-1">
            <h2 className="text-lg font-bold text-[var(--foreground)] mb-1">
              Root Cause Analysis
            </h2>
            <div className="text-sm font-semibold text-[var(--foreground)] mb-1">
              {data.serverName || data.nodeName || data.podName}
            </div>
            {data.clusterName && (
              <div className="text-xs text-[var(--text-secondary)] mb-1">
                Cluster: {data.clusterName}
              </div>
            )}
            {data.nodeName && data.podName && (
              <div className="text-xs text-[var(--text-secondary)] mb-1">
                Node: {data.nodeName}
              </div>
            )}
            <div className="flex items-center gap-3 text-xs">
              <span className={`font-semibold ${
                data.health === 'CRITICAL' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'
              }`}>
                Health: {data.health}
              </span>
              <span className="text-[var(--text-secondary)]">Duration: {data.duration}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--text-secondary)] hover:text-[var(--foreground)] text-xl"
          >
            ×
          </button>
        </div>

        {/* Primary Causes */}
        {data.primaryCauses.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">PRIMARY CAUSES</h3>
            <ul className="space-y-2">
              {data.primaryCauses.map((cause, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 mt-1">•</span>
                  <div className="flex-1">
                    <div className="text-sm text-[var(--foreground)]">{cause.description}</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {cause.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Secondary Signals */}
        {data.secondarySignals.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">SECONDARY SIGNALS</h3>
            <ul className="space-y-2">
              {data.secondarySignals.map((signal, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-yellow-600 dark:text-yellow-400 mt-1">•</span>
                  <div className="flex-1">
                    <div className="text-sm text-[var(--foreground)]">{signal.description}</div>
                    {signal.evidence && (
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {signal.evidence.metric && `Metric: ${signal.evidence.metric}`}
                        {signal.evidence.log && `Log: ${signal.evidence.log}`}
                        {signal.evidence.kubernetes && `K8s: ${signal.evidence.kubernetes}`}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Contextual Signals */}
        {data.contextualSignals && data.contextualSignals.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">CONTEXTUAL SIGNALS</h3>
            <ul className="space-y-2">
              {data.contextualSignals.map((signal, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-[var(--foreground-secondary)] dark:text-gray-400 mt-1">•</span>
                  <div className="text-sm text-[var(--text-secondary)]">{signal.description}</div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Impact */}
        {data.impact && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">IMPACT</h3>
            {data.impact.podsAffected !== undefined && (
              <div className="text-sm text-[var(--foreground)] mb-1">
                Pods affected: {data.impact.podsAffected}
              </div>
            )}
            {data.impact.servicesImpacted && data.impact.servicesImpacted.length > 0 && (
              <div className="text-sm text-[var(--foreground)] mb-1">
                Services impacted: {data.impact.servicesImpacted.join(', ')}
              </div>
            )}
            {data.impact.latencyIncrease && (
              <div className="text-sm text-[var(--foreground)]">
                Service latency increased: {data.impact.latencyIncrease}
              </div>
            )}
          </div>
        )}

        {/* Correlated Metrics */}
        {data.correlatedMetrics.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">CORRELATED METRICS</h3>
            <ul className="space-y-2">
              {data.correlatedMetrics.map((metric, index) => (
                <li key={index} className="text-sm">
                  <span className="text-[var(--foreground)] font-medium">{metric.metric}</span>
                  <span className={`ml-2 ${
                    metric.trend === 'INCREASE' || metric.trend === 'SPIKE' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                  }`}>
                    {metric.trend === 'INCREASE' ? '↑' : metric.trend === 'DECREASE' ? '↓' : '⚡'} 
                  </span>
                  <span className="text-[var(--text-secondary)] ml-2">
                    at {metric.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Related Log Signals */}
        {data.relatedLogSignals.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">RELATED LOG SIGNALS</h3>
            <ul className="space-y-2">
              {data.relatedLogSignals.map((signal, index) => (
                <li key={index} className="text-sm">
                  <span className={`${
                    signal.type === 'ERROR' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {signal.type}:
                  </span>
                  <span className="text-[var(--foreground)] ml-1">{signal.message}</span>
                  {signal.count && signal.count > 1 && (
                    <span className="text-[var(--text-secondary)] ml-1">({signal.count}x)</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Kubernetes Impact */}
        {data.kubernetesImpact && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">RELATED KUBERNETES IMPACT</h3>
            {data.kubernetesImpact.nodeName && (
              <div className="mb-2">
                <div className="text-sm text-[var(--foreground)]">
                  Node: <span className="font-medium">{data.kubernetesImpact.nodeName}</span>
                </div>
                {data.kubernetesImpact.pressure && (
                  <div className="text-xs text-[var(--text-secondary)] mt-1">
                    Pressure: {[
                      data.kubernetesImpact.pressure.cpu && 'CPU',
                      data.kubernetesImpact.pressure.memory && 'Memory',
                      data.kubernetesImpact.pressure.disk && 'Disk',
                    ].filter(Boolean).join(', ')}
                  </div>
                )}
              </div>
            )}
            {data.kubernetesImpact.podsAffected && data.kubernetesImpact.podsAffected.length > 0 && (
              <div className="text-sm text-[var(--foreground)]">
                {data.kubernetesImpact.podsAffected.length} pod{data.kubernetesImpact.podsAffected.length > 1 ? 's' : ''} restarted
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-4 border-t border-[var(--border-color)]">
          <button
            onClick={handleViewLogs}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            View Logs
          </button>
          <button
            onClick={handleViewDetails}
            className="w-full px-4 py-2 bg-[var(--surface)] text-[var(--foreground)] rounded-md hover:bg-[var(--surface-elevated)] transition-colors text-sm font-medium"
          >
            {data.serverId ? 'View Server Details' : data.nodeId ? 'View Node Details' : 'View Pod Details'}
          </button>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors text-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
