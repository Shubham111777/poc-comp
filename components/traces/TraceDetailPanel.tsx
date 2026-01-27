'use client';

import { Trace } from '@/types/traces';
import { useRouter } from 'next/navigation';

interface TraceDetailPanelProps {
  trace: Trace | null;
  onClose: () => void;
}

export default function TraceDetailPanel({ trace, onClose }: TraceDetailPanelProps) {
  const router = useRouter();

  if (!trace) return null;

  const maxDuration = Math.max(...trace.spans.map(s => s.duration));
  const totalDuration = trace.duration;

  const getSpanWidth = (duration: number) => {
    return `${(duration / totalDuration) * 100}%`;
  };

  const getStatusColor = (status: Trace['status']) => {
    switch (status) {
      case 'ERROR': return 'bg-red-500';
      case 'TIMEOUT': return 'bg-orange-500';
      case 'SUCCESS': return 'bg-green-500';
    }
  };

  const handleViewLogs = () => {
    const params = new URLSearchParams();
    if (trace.serverId) params.set('server', trace.serverId);
    if (trace.nodeId) params.set('node', trace.nodeId);
    if (trace.podId) params.set('pod', trace.podId);
    params.set('timestamp', trace.startTime.toISOString());
    params.set('window', '5m');
    router.push(`/logs?${params.toString()}`);
  };

  const handleViewMetrics = () => {
    if (trace.serverId) {
      router.push(`/infrastructure/servers/${trace.serverId}?tab=performance&timestamp=${trace.startTime.toISOString()}`);
    } else if (trace.nodeId && trace.clusterId) {
      router.push(`/infrastructure/kubernetes/${trace.clusterId}/nodes/${trace.nodeId}?tab=performance&timestamp=${trace.startTime.toISOString()}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--surface-highest)] rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[var(--border-color-strong)]">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6 pb-4 border-b border-[var(--border-color)]">
            <div>
              <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">Trace Detail</h2>
              <div className="text-sm text-[var(--text-secondary)]">
                <div>Trace ID: {trace.id}</div>
                <div>Start Time: {trace.startTime.toLocaleString()}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(trace.status)} text-white`}>
                    {trace.status}
                  </span>
                  <span className="font-semibold">Duration: {trace.duration} ms</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[var(--text-secondary)] hover:text-[var(--foreground)] text-2xl"
            >
              ×
            </button>
          </div>

          {/* Trace Timeline */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Trace Timeline</h3>
            <div className="space-y-3">
              {trace.spans.map((span, index) => (
                <div key={span.id} className="flex items-center gap-4">
                  <div className="w-32 text-xs text-[var(--foreground)] font-medium">
                    {span.name}
                  </div>
                  <div className="flex-1 relative h-8 bg-gray-200 dark:bg-gray-700 rounded">
                    <div
                      className={`h-full rounded ${
                        span.status === 'ERROR' ? 'bg-red-500' :
                        span.status === 'TIMEOUT' ? 'bg-orange-500' :
                        'bg-blue-500'
                      }`}
                      style={{ width: getSpanWidth(span.duration) }}
                    >
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-semibold">
                        {span.duration}ms
                      </div>
                    </div>
                  </div>
                  <div className="w-24 text-xs text-[var(--text-secondary)] text-right">
                    {span.startTime.toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      second: '2-digit',
                      hour12: false,
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Span Details */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Span Details</h3>
            <div className="space-y-3">
              {trace.spans.map((span) => (
                <div key={span.id} className="border border-[var(--border-color)] rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-[var(--foreground)]">{span.name}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {span.component} • {span.duration}ms
                    </div>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">
                    Start: {span.startTime.toLocaleTimeString()} | Duration: {span.duration}ms
                  </div>
                  {span.error && (
                    <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                      Error: {span.error}
                    </div>
                  )}
                  {span.metadata && Object.keys(span.metadata).length > 0 && (
                    <div className="text-xs text-[var(--text-secondary)] mt-2">
                      Metadata: {JSON.stringify(span.metadata, null, 2)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Correlation */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Correlation</h3>
            <div className="flex gap-2">
              {trace.relatedLogs && trace.relatedLogs.length > 0 && (
                <button
                  onClick={handleViewLogs}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                >
                  View Related Logs ({trace.relatedLogs.length})
                </button>
              )}
              {trace.relatedMetrics && trace.relatedMetrics.length > 0 && (
                <button
                  onClick={handleViewMetrics}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                >
                  View Related Metrics ({trace.relatedMetrics.length})
                </button>
              )}
            </div>
          </div>

          {/* Close Button */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[var(--surface)] text-[var(--foreground)] rounded-md hover:bg-[var(--surface-elevated)] transition-colors text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
