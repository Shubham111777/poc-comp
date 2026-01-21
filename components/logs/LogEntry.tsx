'use client';

import { useState } from 'react';

interface LogEntryData {
  id: string;
  timestamp: Date;
  component: string;
  checkpointId?: string;
  zone: string;
  severity: 'error' | 'warning' | 'info' | 'debug';
  message: string;
  requestId?: string;
  structuredFields?: Record<string, any>;
  stackTrace?: string;
  flowPath?: string[];
  relatedAlerts?: number;
  relatedMetrics?: any;
  relatedTraces?: any;
}

interface LogEntryProps {
  log: LogEntryData;
  onComponentClick?: (component: string) => void;
  onCheckpointClick?: (checkpointId: string) => void;
  onRequestIdClick?: (requestId: string) => void;
  onViewFullContext?: (log: LogEntryData) => void;
}

export default function LogEntry({
  log,
  onComponentClick,
  onCheckpointClick,
  onRequestIdClick,
  onViewFullContext,
}: LogEntryProps) {
  const [expanded, setExpanded] = useState(false);
  const [showStackTrace, setShowStackTrace] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'info':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'debug':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error':
        return '🔴';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      case 'debug':
        return '🔍';
      default:
        return '•';
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return date.toLocaleString();
  };

  return (
    <div className="bg-white dark:bg-gray-800 border rounded-lg transition-all">
      {/* Tier 1: Summary View */}
      <div
        className={`p-4 cursor-pointer ${expanded ? 'border-b border-[var(--border-color)]' : ''}`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg">{getSeverityIcon(log.severity)}</span>
            <span className={`px-2 py-1 rounded text-xs font-medium border ${getSeverityColor(log.severity)}`}>
              {log.severity.toUpperCase()}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onComponentClick?.(log.component);
              }}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              {log.component}
            </button>
            {log.checkpointId && (
              <>
                <span className="text-xs text-[var(--text-secondary)]">•</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCheckpointClick?.(log.checkpointId!);
                  }}
                  className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-200 dark:hover:bg-blue-900/50"
                >
                  {log.checkpointId}
                </button>
              </>
            )}
            <span className="text-xs text-[var(--text-secondary)]">•</span>
            <span className="text-xs text-[var(--text-secondary)]">{log.zone}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-secondary)] font-mono">
              {formatTimestamp(log.timestamp)}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              {expanded ? 'Collapse' : 'View Details →'}
            </button>
          </div>
        </div>
        <div className="text-sm mb-2">{log.message}</div>
        {log.requestId && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-secondary)]">Request ID:</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRequestIdClick?.(log.requestId!);
              }}
              className="text-xs font-mono text-blue-600 hover:text-blue-700 hover:underline"
            >
              {log.requestId}
            </button>
          </div>
        )}
      </div>

      {/* Tier 2: Expanded View (Inline) */}
      {expanded && (
        <div className="p-4 bg-gray-50 dark:bg-gray-900 border-t border-[var(--border-color)]">
          <div className="space-y-4">
            {/* Structured Fields */}
            {log.structuredFields && Object.keys(log.structuredFields).length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-[var(--text-secondary)] mb-2">Structured Fields:</h4>
                <div className="space-y-1 text-xs">
                  {Object.entries(log.structuredFields).map(([key, value]) => (
                    <div key={key} className="flex">
                      <span className="text-[var(--text-secondary)] w-32">• {key}:</span>
                      <span className="font-mono">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stack Trace */}
            {log.stackTrace && (
              <div>
                <button
                  onClick={() => setShowStackTrace(!showStackTrace)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 mb-2"
                >
                  {showStackTrace ? 'Hide' : 'Show'} Stack Trace →
                </button>
                {showStackTrace && (
                  <div className="bg-gray-900 dark:bg-black rounded p-3 text-xs font-mono text-green-400 overflow-x-auto">
                    <pre>{log.stackTrace}</pre>
                  </div>
                )}
              </div>
            )}

            {/* Flow Path */}
            {log.flowPath && log.flowPath.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-[var(--text-secondary)] mb-2">Flow Path:</h4>
                <div className="text-xs">
                  {log.flowPath.join(' → ')}
                </div>
              </div>
            )}

            {/* Related Context */}
            <div>
              <h4 className="text-xs font-semibold text-[var(--text-secondary)] mb-2">Related Context:</h4>
              <div className="flex gap-4 text-xs">
                {log.relatedAlerts !== undefined && (
                  <button className="text-blue-600 hover:text-blue-700 hover:underline">
                    Related Alerts: {log.relatedAlerts}
                  </button>
                )}
                {log.relatedMetrics && (
                  <button className="text-blue-600 hover:text-blue-700 hover:underline">
                    View Metrics →
                  </button>
                )}
                {log.relatedTraces && (
                  <button className="text-blue-600 hover:text-blue-700 hover:underline">
                    View Trace →
                  </button>
                )}
              </div>
            </div>

            {/* View Full Context Button */}
            <button
              onClick={() => onViewFullContext?.(log)}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              View Full Context →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
