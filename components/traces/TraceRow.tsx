'use client';

import { useState } from 'react';
import { Trace } from '@/types/traces';
import { useRouter } from 'next/navigation';

interface TraceRowProps {
  trace: Trace;
  onViewDetails: (trace: Trace) => void;
}

export default function TraceRow({ trace, onViewDetails }: TraceRowProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusColor = (status: Trace['status']) => {
    switch (status) {
      case 'ERROR': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20';
      case 'TIMEOUT': return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20';
      case 'SUCCESS': return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20';
    }
  };

  const isSlow = trace.duration > 1000; // > 1 second
  const isFailed = trace.status === 'ERROR' || trace.status === 'TIMEOUT';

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

  const handleJumpToDetails = () => {
    if (trace.serverId) {
      router.push(`/infrastructure/servers/${trace.serverId}`);
    } else if (trace.nodeId && trace.clusterId) {
      router.push(`/infrastructure/kubernetes/${trace.clusterId}/nodes/${trace.nodeId}`);
    } else if (trace.podId && trace.nodeId && trace.clusterId) {
      router.push(`/infrastructure/kubernetes/${trace.clusterId}/nodes/${trace.nodeId}/pods/${trace.podId}`);
    }
  };

  return (
    <div className={`border-b border-[var(--border-color)] ${
      isFailed ? 'bg-red-900/10' : isSlow ? 'bg-yellow-900/10' : ''
    }`}>
      <div
        className="p-3 hover:bg-opacity-50 transition-colors cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 w-24">
            <div className="text-xs font-mono text-[var(--text-secondary)]">
              {trace.startTime.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
              })}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-[var(--foreground)]">Trace ID: {trace.id}</span>
              <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(trace.status)}`}>
                {trace.status}
              </span>
              <span className={`text-xs font-semibold ${
                isSlow ? 'text-orange-600 dark:text-orange-400' : 'text-[var(--foreground)]'
              }`}>
                Duration: {trace.duration} ms
              </span>
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Path: {trace.path}
            </div>
          </div>

          <div className="flex-shrink-0 flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(trace);
              }}
                    className="text-xs text-[var(--status-maintenance)] hover:underline"
            >
              View Details
            </button>
            <span className="text-xs">{isExpanded ? '▼' : '▶'}</span>
          </div>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-semibold text-[var(--text-secondary)] mb-1">Correlation</div>
                <div className="space-y-1">
                  {trace.relatedLogs && trace.relatedLogs.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewLogs();
                      }}
                      className="text-blue-600 dark:text-blue-400 hover:underline block"
                    >
                      View Related Logs ({trace.relatedLogs.length})
                    </button>
                  )}
                  {trace.relatedMetrics && trace.relatedMetrics.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewMetrics();
                      }}
                      className="text-blue-600 dark:text-blue-400 hover:underline block"
                    >
                      View Related Metrics ({trace.relatedMetrics.length})
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJumpToDetails();
                    }}
                    className="text-blue-600 dark:text-blue-400 hover:underline block"
                  >
                    Jump to Server/Node/Pod Details
                  </button>
                </div>
              </div>
              <div>
                <div className="font-semibold text-[var(--text-secondary)] mb-1">Spans</div>
                <div className="space-y-1">
                  {trace.spans.slice(0, 3).map((span) => (
                    <div key={span.id} className="text-[var(--foreground)]">
                      {span.name}: {span.duration}ms
                    </div>
                  ))}
                  {trace.spans.length > 3 && (
                    <div className="text-[var(--text-secondary)]">+{trace.spans.length - 3} more</div>
                  )}
                </div>
              </div>
              <div>
                <div className="font-semibold text-[var(--text-secondary)] mb-1">Context</div>
                <div className="space-y-1 text-[var(--foreground)]">
                  {trace.serverId && <div>Server: {trace.serverId}</div>}
                  {trace.nodeId && <div>Node: {trace.nodeId}</div>}
                  {trace.podId && <div>Pod: {trace.podId}</div>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
