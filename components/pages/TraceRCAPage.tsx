'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  TraceSummary,
  ExecutionStep,
  RootCauseAnalysis,
  DependencyTreeNode,
  ServerContext,
  LogEntry,
} from '@/types/apiObservability';

// Mock data generators
const generateTraceSummary = (traceId: string): TraceSummary => {
  return {
    traceId,
    apiName: 'User Management API',
    endpoint: '/api/v1/users',
    httpMethod: 'GET',
    status: 500,
    totalDuration: 1250,
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    servers: ['server-01', 'server-02'],
    zone: 'DC-MUMBAI',
    environment: 'PROD',
    service: 'user-service',
  };
};

const generateExecutionSteps = (): ExecutionStep[] => {
  const baseTime = Date.now() - 5 * 60 * 1000;
  return [
    {
      step: 'Request received',
      timestamp: new Date(baseTime),
      duration: 0,
      type: 'request_received',
      status: 'success',
    },
    {
      step: 'Authentication check',
      timestamp: new Date(baseTime + 10),
      duration: 10,
      type: 'internal_call',
      status: 'success',
    },
    {
      step: 'Database query - users table',
      timestamp: new Date(baseTime + 50),
      duration: 800,
      type: 'db_query',
      status: 'slow',
      details: 'Connection pool wait: 750ms',
      dependency: {
        type: 'database',
        name: 'PostgreSQL',
        duration: 800,
        statusCode: 200,
      },
    },
    {
      step: 'External API call - user preferences',
      timestamp: new Date(baseTime + 900),
      duration: 200,
      type: 'external_api',
      status: 'success',
      dependency: {
        type: 'external_api',
        name: 'preferences-service',
        duration: 200,
        statusCode: 200,
      },
    },
    {
      step: 'Cache update',
      timestamp: new Date(baseTime + 1150),
      duration: 50,
      type: 'internal_call',
      status: 'success',
    },
    {
      step: 'Response sent',
      timestamp: new Date(baseTime + 1250),
      duration: 50,
      type: 'response',
      status: 'error',
      details: 'Timeout after 1250ms',
    },
  ];
};

const generateRootCause = (): RootCauseAnalysis => {
  return {
    whatFailed: 'Request timeout after 1250ms',
    whereFailed: 'Database query execution in user-service',
    whyFailed: 'Database connection pool exhausted. All connections were in use, causing 750ms wait time before query execution could begin.',
    whatChanged: 'Deployment v3.2.1 at 14:30 UTC increased connection pool usage by 40%',
    confidence: 92,
    relatedTraces: ['trace-123', 'trace-124', 'trace-125'],
  };
};

const generateDependencyTree = (): DependencyTreeNode => {
  return {
    name: 'Client',
    type: 'client',
    timeSpent: 0,
    children: [
      {
        name: 'API Gateway',
        type: 'gateway',
        timeSpent: 20,
        children: [
          {
            name: 'user-service',
            type: 'service',
            timeSpent: 1230,
            children: [
              {
                name: 'PostgreSQL',
                type: 'database',
                timeSpent: 800,
                error: 'Connection pool exhausted',
                children: [],
              },
              {
                name: 'preferences-service',
                type: 'external_api',
                timeSpent: 200,
                children: [],
              },
            ],
          },
        ],
      },
    ],
  };
};

const generateServerContext = (): ServerContext => {
  return {
    cpuUsage: 85,
    memoryUsage: 78,
    threadPoolSaturation: 95,
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
  };
};

const generateLogs = (traceId: string): LogEntry[] => {
  const baseTime = Date.now() - 5 * 60 * 1000;
  return [
    {
      timestamp: new Date(baseTime),
      level: 'INFO',
      message: 'Request received: GET /api/v1/users',
      traceId,
      service: 'user-service',
      server: 'server-01',
    },
    {
      timestamp: new Date(baseTime + 10),
      level: 'DEBUG',
      message: 'Authentication successful',
      traceId,
      service: 'user-service',
      server: 'server-01',
    },
    {
      timestamp: new Date(baseTime + 50),
      level: 'WARN',
      message: 'Database connection pool wait: 750ms',
      traceId,
      service: 'user-service',
      server: 'server-01',
      metadata: { poolSize: 20, activeConnections: 20 },
    },
    {
      timestamp: new Date(baseTime + 800),
      level: 'ERROR',
      message: 'Database query timeout after 800ms',
      traceId,
      service: 'user-service',
      server: 'server-01',
      metadata: { query: 'SELECT * FROM users WHERE id = ?' },
    },
    {
      timestamp: new Date(baseTime + 1250),
      level: 'ERROR',
      message: 'Request timeout after 1250ms',
      traceId,
      service: 'user-service',
      server: 'server-01',
    },
  ];
};

export default function TraceRCAPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const traceId = searchParams.get('traceId') || 'trace-123';

  const [traceSummary, setTraceSummary] = useState<TraceSummary | null>(null);
  const [executionSteps, setExecutionSteps] = useState<ExecutionStep[]>([]);
  const [rootCause, setRootCause] = useState<RootCauseAnalysis | null>(null);
  const [dependencyTree, setDependencyTree] = useState<DependencyTreeNode | null>(null);
  const [serverContext, setServerContext] = useState<ServerContext | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    setTraceSummary(generateTraceSummary(traceId));
    setExecutionSteps(generateExecutionSteps());
    setRootCause(generateRootCause());
    setDependencyTree(generateDependencyTree());
    setServerContext(generateServerContext());
    setLogs(generateLogs(traceId));
  }, [traceId]);

  if (!traceSummary) {
    return <div className="p-6">Loading trace...</div>;
  }

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'text-green-600';
    if (status >= 400 && status < 500) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'slow':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'ERROR':
      case 'FATAL':
        return 'text-red-600';
      case 'WARN':
        return 'text-yellow-600';
      case 'INFO':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const renderDependencyTree = (node: DependencyTreeNode, level: number = 0): React.ReactElement => {
    return (
      <div key={node.name} className="ml-4">
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-2 h-2 rounded-full ${
            node.error ? 'bg-red-500' : 'bg-blue-500'
          }`} />
          <span className="font-semibold">{node.name}</span>
          <span className="text-xs text-[var(--text-secondary)]">({node.type})</span>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {node.timeSpent}ms
          </span>
          {node.error && (
            <span className="text-xs text-red-600">- {node.error}</span>
          )}
        </div>
        {node.children.map((child) => renderDependencyTree(child, level + 1))}
      </div>
    );
  };

  const handleViewFullLogs = () => {
    router.push(`/logs?traceId=${traceId}&service=${traceSummary.service}&timeRange=1h`);
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Trace / Root Cause Analysis (TRA)</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Deep-dive investigation. Answer: "Why did THIS request fail or become slow?"
        </p>
      </div>

      {/* Trace Summary */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Trace Summary</h2>
        <div className="grid grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Trace ID</div>
            <div className="font-mono text-sm font-semibold">{traceSummary.traceId}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">API Name</div>
            <div className="text-sm font-semibold">{traceSummary.apiName}</div>
            <div className="font-mono text-xs text-[var(--text-secondary)]">
              {traceSummary.httpMethod} {traceSummary.endpoint}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Status</div>
            <div className={`text-lg font-bold ${getStatusColor(traceSummary.status)}`}>
              {traceSummary.status}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Total Duration</div>
            <div className="text-lg font-bold">{traceSummary.totalDuration}ms</div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-6 mt-4">
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Timestamp</div>
            <div className="text-sm">{traceSummary.timestamp.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Service</div>
            <div className="text-sm">{traceSummary.service}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Zone</div>
            <div className="text-sm">{traceSummary.zone}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Servers</div>
            <div className="text-sm">{traceSummary.servers.join(', ')}</div>
          </div>
        </div>
      </div>

      {/* Execution Timeline */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Execution Timeline</h2>
        <div className="space-y-3">
          {executionSteps.map((step, idx) => (
            <div key={idx} className="flex items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{step.step}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStepStatusColor(step.status)}`}>
                    {step.status.toUpperCase()}
                  </span>
                  {step.duration > 0 && (
                    <span className="text-xs text-[var(--text-secondary)]">
                      {step.duration}ms
                    </span>
                  )}
                </div>
                {step.details && (
                  <div className="text-xs text-[var(--text-secondary)] ml-4">{step.details}</div>
                )}
                {step.dependency && (
                  <div className="text-xs text-[var(--text-secondary)] ml-4 mt-1">
                    {step.dependency.type}: {step.dependency.name} ({step.dependency.duration}ms)
                  </div>
                )}
              </div>
              <div className="text-xs text-[var(--text-secondary)] font-mono">
                {step.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Root Cause Panel */}
      {rootCause && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4 text-red-900">
            Root Cause Analysis
          </h2>
          <div className="space-y-3">
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">What Failed</div>
              <div className="text-sm font-semibold">{rootCause.whatFailed}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Where It Failed</div>
              <div className="text-sm font-semibold">{rootCause.whereFailed}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Why It Failed</div>
              <div className="text-sm">{rootCause.whyFailed}</div>
            </div>
            {rootCause.whatChanged && (
              <div>
                <div className="text-xs text-[var(--text-secondary)] mb-1">What Changed</div>
                <div className="text-sm">{rootCause.whatChanged}</div>
              </div>
            )}
            <div className="flex items-center gap-2 pt-2 border-t border-red-200">
              <span className="text-xs text-[var(--text-secondary)]">Confidence:</span>
              <span className="text-sm font-semibold">{rootCause.confidence}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Dependency Tree */}
      {dependencyTree && (
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Dependency Tree (Request-scoped)</h2>
          <div className="font-mono text-sm">
            {renderDependencyTree(dependencyTree)}
          </div>
        </div>
      )}

      {/* Server Context */}
      {serverContext && (
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Server Context (at request time)</h2>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">CPU Usage</div>
              <div className={`text-lg font-bold ${
                serverContext.cpuUsage > 80 ? 'text-red-600' : 
                serverContext.cpuUsage > 60 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {serverContext.cpuUsage}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Memory Usage</div>
              <div className={`text-lg font-bold ${
                serverContext.memoryUsage > 80 ? 'text-red-600' : 
                serverContext.memoryUsage > 60 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {serverContext.memoryUsage}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Thread Pool Saturation</div>
              <div className={`text-lg font-bold ${
                serverContext.threadPoolSaturation > 80 ? 'text-red-600' : 
                serverContext.threadPoolSaturation > 60 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {serverContext.threadPoolSaturation}%
              </div>
            </div>
          </div>
          <div className="mt-4 text-xs text-[var(--text-secondary)]">
            Timestamp: {serverContext.timestamp.toLocaleString()}
          </div>
        </div>
      )}

      {/* Logs Preview */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Logs Preview (filtered by trace ID)</h2>
          <button
            onClick={handleViewFullLogs}
            className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700"
          >
            View Full Logs →
          </button>
        </div>
        <div className="space-y-2 font-mono text-xs">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-4 p-2 rounded hover:bg-gray-50">
              <div className="text-[var(--text-secondary)] min-w-[120px]">
                {log.timestamp.toLocaleTimeString()}
              </div>
              <div className={`min-w-[60px] font-semibold ${getLogLevelColor(log.level)}`}>
                {log.level}
              </div>
              <div className="flex-1">{log.message}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-xs text-[var(--text-secondary)] text-center">
          Showing {logs.length} log entries. Click "View Full Logs" to see all logs for this trace.
        </div>
      </div>
    </div>
  );
}
