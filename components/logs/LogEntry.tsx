'use client';

import { useState } from 'react';
import { LogEntry as LogEntryType } from '@/types/logs';
import { useRouter } from 'next/navigation';

interface LogEntryProps {
  entry: LogEntryType;
  keyword?: string;
}

export default function LogEntry({ entry, keyword }: LogEntryProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const router = useRouter();

  const getLevelColor = (level: LogEntryType['level']) => {
    switch (level) {
      case 'ERROR': return 'text-[var(--log-error)]';
      case 'WARN': return 'text-[var(--log-warn)]';
      case 'INFO': return 'text-[var(--log-info)]';
      case 'DEBUG': return 'text-[var(--log-debug)]';
    }
  };

  const getLevelBgColor = (level: LogEntryType['level']) => {
    switch (level) {
      case 'ERROR': return 'bg-red-900/20';
      case 'WARN': return 'bg-yellow-900/20';
      case 'INFO': return 'bg-blue-900/20';
      case 'DEBUG': return 'bg-[var(--surface)]';
    }
  };

  const highlightKeyword = (text: string, keyword?: string) => {
    if (!keyword) return text;
    const parts = text.split(new RegExp(`(${keyword})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === keyword.toLowerCase() ? (
        <mark key={i} className="bg-yellow-200 dark:bg-yellow-900/50">{part}</mark>
      ) : (
        part
      )
    );
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(entry.raw || entry.message);
  };

  const handleViewMetrics = () => {
    const params = new URLSearchParams();
    params.set('server', entry.host || '');
    params.set('timeRange', '1h');
    params.set('timestamp', entry.timestamp.toISOString());
    router.push(`/infrastructure/servers/${entry.host}?tab=performance&${params.toString()}`);
  };

  const handleViewTraces = () => {
    if (entry.relatedTraces && entry.relatedTraces.length > 0) {
      router.push(`/infrastructure/servers/${entry.host}?tab=traces&traceId=${entry.relatedTraces[0].traceId}`);
    }
  };

  const handleViewSurroundingLogs = () => {
    const params = new URLSearchParams();
    params.set('host', entry.host || '');
    params.set('timestamp', entry.timestamp.toISOString());
    params.set('window', '5m');
    router.push(`/logs?${params.toString()}`);
  };

  return (
    <div className={`border-b border-[var(--border-color)] ${getLevelBgColor(entry.level)}`}>
      <div className="p-3 hover:bg-opacity-50 transition-colors">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-20">
            <div className={`text-xs font-mono ${getLevelColor(entry.level)}`}>
              {entry.timestamp.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
              })}
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold ${getLevelColor(entry.level)}`}>
                {entry.level}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">{entry.component}</span>
              {entry.host && (
                <span className="text-xs text-[var(--text-secondary)]">• {entry.host}</span>
              )}
              {entry.pod && (
                <span className="text-xs text-[var(--text-secondary)]">• Pod: {entry.pod}</span>
              )}
              {entry.container && (
                <span className="text-xs text-[var(--text-secondary)]">• Container: {entry.container}</span>
              )}
            </div>
            
            <div className="text-sm text-[var(--foreground)] mb-2">
              {highlightKeyword(entry.message, keyword)}
            </div>

            {/* Correlation Actions */}
            {(entry.relatedMetrics || entry.relatedTraces) && (
              <div className="flex flex-wrap gap-2 mt-2">
                {entry.relatedMetrics && entry.relatedMetrics.length > 0 && (
                  <button
                    onClick={handleViewMetrics}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View Related Metrics
                  </button>
                )}
                {entry.relatedTraces && entry.relatedTraces.length > 0 && (
                  <button
                    onClick={handleViewTraces}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View Related Traces
                  </button>
                )}
                <button
                  onClick={handleViewSurroundingLogs}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View Surrounding Logs (±5 min)
                </button>
              </div>
            )}

            {/* Expanded Details */}
            {isExpanded && (
              <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
                {entry.raw && (
                  <div className="mb-2">
                    <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">Raw Log</div>
                    <pre className="text-xs bg-[var(--background)] p-2 rounded overflow-x-auto font-mono">
                      {entry.raw}
                    </pre>
                  </div>
                )}
                {entry.relatedMetrics && entry.relatedMetrics.length > 0 && (
                  <div className="mb-2">
                    <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">Related Metrics</div>
                    <ul className="text-xs text-[var(--foreground)] space-y-1">
                      {entry.relatedMetrics.map((metric, i) => (
                        <li key={i}>
                          {metric.metric}: {metric.value} at {metric.timestamp.toLocaleTimeString()}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {entry.relatedTraces && entry.relatedTraces.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">Related Traces</div>
                    <ul className="text-xs text-[var(--foreground)] space-y-1">
                      {entry.relatedTraces.map((trace, i) => (
                        <li key={i}>
                          Trace {trace.traceId}: {trace.latency}ms at {trace.timestamp.toLocaleTimeString()}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex-shrink-0 flex items-start gap-2">
            <button
              onClick={copyToClipboard}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--foreground)]"
              title="Copy log"
            >
              📋
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--foreground)]"
            >
              {isExpanded ? '▼' : '▶'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
