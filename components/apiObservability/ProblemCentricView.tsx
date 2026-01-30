'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Problem, ProblemLifecycleEvent } from '@/types/apiObservability';

// Mock data generator
const generateProblems = (): Problem[] => {
  const now = new Date();
  return [
    {
      id: 'prob-001',
      title: 'Checkout API degradation impacting 18% of traffic',
      description: 'Database lock contention causing P95 latency spike to 450ms (baseline: 120ms). Error rate increased to 2.8% (baseline: 0.3%).',
      severity: 'critical',
      status: 'investigating',
      startTime: new Date(now.getTime() - 45 * 60 * 1000),
      lastUpdated: new Date(now.getTime() - 5 * 60 * 1000),
      rootCause: 'DB lock contention after deployment v3.2.1',
      rootCauseConfidence: 92,
      impactedAPIs: ['/api/v1/checkout', '/api/v1/orders'],
      impactedServices: ['order-service', 'payment-service'],
      impactedUsers: 1250,
      trafficImpactPercent: 18.2,
      relatedAlerts: ['alert-123', 'alert-124', 'alert-125'],
      relatedTraces: ['trace-abc', 'trace-def', 'trace-ghi'],
      lifecycle: [
        { timestamp: new Date(now.getTime() - 45 * 60 * 1000), type: 'detected', description: 'Metric deviation detected: P95 latency +275%' },
        { timestamp: new Date(now.getTime() - 44 * 60 * 1000), type: 'alerted', description: 'Alert fired: High latency on /api/v1/checkout' },
        { timestamp: new Date(now.getTime() - 43 * 60 * 1000), type: 'investigating', description: 'Team assigned: Order Service Team' },
        { timestamp: new Date(now.getTime() - 5 * 60 * 1000), type: 'root_cause_identified', description: 'Root cause: DB lock contention after deployment v3.2.1' },
      ],
    },
    {
      id: 'prob-002',
      title: 'Authentication service timeout affecting mobile app',
      description: 'Mobile app clients experiencing 5s timeouts on /api/v1/auth/login. Affects 8% of mobile traffic.',
      severity: 'high',
      status: 'open',
      startTime: new Date(now.getTime() - 20 * 60 * 1000),
      lastUpdated: new Date(now.getTime() - 2 * 60 * 1000),
      rootCause: 'External identity provider slow response',
      rootCauseConfidence: 78,
      impactedAPIs: ['/api/v1/auth/login'],
      impactedServices: ['auth-service'],
      impactedUsers: 320,
      trafficImpactPercent: 8.1,
      relatedAlerts: ['alert-126'],
      relatedTraces: ['trace-jkl'],
      lifecycle: [
        { timestamp: new Date(now.getTime() - 20 * 60 * 1000), type: 'detected', description: 'Error spike detected: 5xx errors on /api/v1/auth/login' },
        { timestamp: new Date(now.getTime() - 19 * 60 * 1000), type: 'alerted', description: 'Alert fired: High error rate on auth service' },
      ],
    },
  ];
};

export default function ProblemCentricView() {
  const router = useRouter();
  const [problems] = useState<Problem[]>(generateProblems());

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-600 text-white';
      case 'high':
        return 'bg-orange-600 text-white';
      case 'medium':
        return 'bg-yellow-600 text-white';
      case 'low':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'mitigated':
        return 'bg-yellow-100 text-yellow-800';
      case 'investigating':
        return 'bg-blue-100 text-blue-800';
      case 'open':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLifecycleIcon = (type: string) => {
    switch (type) {
      case 'detected':
        return '🔍';
      case 'alerted':
        return '🚨';
      case 'investigating':
        return '🔎';
      case 'root_cause_identified':
        return '✅';
      case 'mitigated':
        return '🛡️';
      case 'resolved':
        return '✓';
      default:
        return '•';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Problem vs Alert vs Metric</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Problem:</strong> One issue grouping multiple signals (alerts, metrics, traces). Example: "Checkout API degradation"</p>
          <p><strong>Alert:</strong> Single threshold breach. Example: &quot;P95 latency &gt; 200ms&quot;</p>
          <p><strong>Metric:</strong> Raw measurement. Example: "P95 latency = 450ms"</p>
          <p className="mt-2"><strong>Goal:</strong> One problem, not 10 alerts. Reduces noise and focuses on root cause.</p>
        </div>
      </div>

      <div className="bg-white border border-(--border-color) rounded-lg">
        <div className="p-4 border-b border-(--border-color)">
          <h3 className="text-lg font-semibold">Active Problems</h3>
          <p className="text-xs text-(--text-secondary) mt-1">
            Problems group multiple alerts and signals into actionable incidents
          </p>
        </div>

        <div className="divide-y divide-(--border-color)">
          {problems.map((problem) => (
            <div key={problem.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-lg font-semibold">{problem.title}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(problem.severity)}`}>
                      {problem.severity.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(problem.status)}`}>
                      {problem.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-(--text-secondary) mb-3">{problem.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Traffic Impact</div>
                  <div className="text-lg font-semibold text-red-600">{problem.trafficImpactPercent}%</div>
                </div>
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Impacted Users</div>
                  <div className="text-lg font-semibold">{problem.impactedUsers?.toLocaleString() || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Root Cause Confidence</div>
                  <div className="text-lg font-semibold">{problem.rootCauseConfidence}%</div>
                </div>
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Duration</div>
                  <div className="text-lg font-semibold">
                    {Math.round((Date.now() - problem.startTime.getTime()) / 60000)}m
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs font-semibold text-(--text-secondary) mb-2">Root Cause</div>
                <div className="text-sm bg-yellow-50 border border-yellow-200 rounded p-3">
                  {problem.rootCause}
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs font-semibold text-(--text-secondary) mb-2">Impacted APIs & Services</div>
                <div className="flex flex-wrap gap-2">
                  {problem.impactedAPIs.map((api, idx) => (
                    <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                      {api}
                    </span>
                  ))}
                  {problem.impactedServices.map((svc, idx) => (
                    <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                      {svc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs font-semibold text-(--text-secondary) mb-2">Problem Lifecycle</div>
                <div className="space-y-2">
                  {problem.lifecycle.map((event, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs">
                      <div className="mt-0.5">{getLifecycleIcon(event.type)}</div>
                      <div className="flex-1">
                        <div className="font-medium">{event.type.replace('_', ' ').toUpperCase()}</div>
                        <div className="text-(--text-secondary)">{event.description}</div>
                        <div className="text-(--text-secondary) mt-1">
                          {event.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => router.push(`/api-observability/trace?traceId=${problem.relatedTraces[0]}`)}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700"
                >
                  View Trace / RCA
                </button>
                <button
                  onClick={() => router.push(`/logs?keyword=${problem.impactedAPIs[0]}&severity=ERROR`)}
                  className="px-3 py-1.5 bg-gray-200 text-gray-800 rounded text-xs font-medium hover:bg-gray-300"
                >
                  View Logs
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
