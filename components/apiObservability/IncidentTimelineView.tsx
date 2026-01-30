'use client';

import { UnifiedIncidentTimeline, IncidentTimelineEvent } from '@/types/apiObservability';

// Mock data generator
const generateIncidentTimeline = (): UnifiedIncidentTimeline => {
  const now = new Date();
  return {
    problemId: 'prob-001',
    events: [
      {
        timestamp: new Date(now.getTime() - 50 * 60 * 1000),
        type: 'deployment',
        title: 'Deployment v3.2.1',
        description: 'Deployment to order-service in DC-BANGALORE',
        severity: 'low',
        relatedEntity: {
          type: 'deployment',
          id: 'chg-001',
          name: 'v3.2.1',
        },
      },
      {
        timestamp: new Date(now.getTime() - 45 * 60 * 1000),
        type: 'metric_deviation',
        title: 'P95 Latency Deviation',
        description: 'P95 latency increased from 120ms to 450ms (+275%)',
        severity: 'high',
        relatedEntity: {
          type: 'api',
          id: '/api/v1/checkout',
          name: '/api/v1/checkout',
        },
      },
      {
        timestamp: new Date(now.getTime() - 44 * 60 * 1000),
        type: 'error_spike',
        title: 'Error Rate Spike',
        description: 'Error rate increased from 0.3% to 2.8%',
        severity: 'critical',
        relatedEntity: {
          type: 'api',
          id: '/api/v1/checkout',
          name: '/api/v1/checkout',
        },
      },
      {
        timestamp: new Date(now.getTime() - 43 * 60 * 1000),
        type: 'sla_breach',
        title: 'SLA Breach Detected',
        description: 'SLA compliance dropped below 99.9% threshold',
        severity: 'critical',
        relatedEntity: {
          type: 'api',
          id: '/api/v1/checkout',
          name: '/api/v1/checkout',
        },
      },
      {
        timestamp: new Date(now.getTime() - 42 * 60 * 1000),
        type: 'alert',
        title: 'Alert: High Latency',
        description: 'Alert fired: P95 latency > 200ms on /api/v1/checkout',
        severity: 'high',
        relatedEntity: {
          type: 'alert',
          id: 'alert-123',
          name: 'High Latency Alert',
        },
      },
      {
        timestamp: new Date(now.getTime() - 41 * 60 * 1000),
        type: 'alert',
        title: 'Alert: High Error Rate',
        description: 'Alert fired: Error rate > 1% on /api/v1/checkout',
        severity: 'critical',
        relatedEntity: {
          type: 'alert',
          id: 'alert-124',
          name: 'High Error Rate Alert',
        },
      },
      {
        timestamp: new Date(now.getTime() - 40 * 60 * 1000),
        type: 'investigation',
        title: 'Investigation Started',
        description: 'Team assigned: Order Service Team',
        severity: 'medium',
      },
      {
        timestamp: new Date(now.getTime() - 5 * 60 * 1000),
        type: 'investigation',
        title: 'Root Cause Identified',
        description: 'Root cause: DB lock contention after deployment v3.2.1',
        severity: 'high',
      },
      {
        timestamp: new Date(now.getTime() - 2 * 60 * 1000),
        type: 'mitigation',
        title: 'Mitigation Applied',
        description: 'Rolled back deployment v3.2.1 to v3.2.0',
        severity: 'medium',
      },
    ],
    startTime: new Date(now.getTime() - 50 * 60 * 1000),
    endTime: new Date(now.getTime() - 2 * 60 * 1000),
    duration: 48,
  };
};

export default function IncidentTimelineView() {
  const timeline = generateIncidentTimeline();

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'deployment':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'metric_deviation':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'error_spike':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'sla_breach':
        return 'bg-red-200 text-red-900 border-red-400';
      case 'alert':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'investigation':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'mitigation':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'resolution':
        return 'bg-green-200 text-green-900 border-green-400';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'deployment':
        return '🚀';
      case 'metric_deviation':
        return '📊';
      case 'error_spike':
        return '⚠️';
      case 'sla_breach':
        return '🚨';
      case 'alert':
        return '🔔';
      case 'investigation':
        return '🔍';
      case 'mitigation':
        return '🛡️';
      case 'resolution':
        return '✅';
      default:
        return '•';
    }
  };

  const getSeverityDot = (severity?: string) => {
    if (!severity) return null;
    const colors = {
      critical: 'bg-red-600',
      high: 'bg-orange-600',
      medium: 'bg-yellow-600',
      low: 'bg-blue-600',
    };
    return <div className={`w-2 h-2 rounded-full ${colors[severity as keyof typeof colors] || 'bg-gray-600'}`} />;
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Unified Incident Timeline</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Purpose:</strong> Single chronological timeline showing all events related to an incident.</p>
          <p><strong>Event Types:</strong> Deployments, metric deviations, error spikes, SLA breaches, alerts, investigations, mitigations, resolutions.</p>
          <p><strong>Benefits:</strong> Understand the full sequence of events, correlate changes with issues, reduce MTTR.</p>
        </div>
      </div>

      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold">Problem Timeline: {timeline.problemId}</h3>
            <p className="text-xs text-(--text-secondary) mt-1">
              Duration: {timeline.duration} minutes | 
              Started: {timeline.startTime.toLocaleString()} | 
              {timeline.endTime && `Ended: ${timeline.endTime.toLocaleString()}`}
            </p>
          </div>
        </div>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300" />

          {/* Events */}
          <div className="space-y-4">
            {timeline.events.map((event, idx) => (
              <div key={idx} className="relative flex items-start gap-4">
                {/* Timeline dot */}
                <div className="relative z-10 flex items-center justify-center w-16 h-16 bg-white border-2 border-gray-300 rounded-full">
                  <span className="text-xl">{getEventIcon(event.type)}</span>
                </div>

                {/* Event content */}
                <div className="flex-1 pb-4">
                  <div className={`border rounded-lg p-4 ${getEventTypeColor(event.type)}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{event.title}</span>
                          {getSeverityDot(event.severity)}
                          {event.severity && (
                            <span className="text-xs px-2 py-0.5 bg-white/50 rounded">
                              {event.severity.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="text-sm mb-2">{event.description}</div>
                        <div className="text-xs opacity-75">
                          {event.timestamp.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {event.relatedEntity && (
                      <div className="mt-3 pt-3 border-t border-current/20">
                        <div className="text-xs">
                          <span className="font-semibold">Related:</span>{' '}
                          <span className="px-2 py-0.5 bg-white/50 rounded">
                            {event.relatedEntity.type}: {event.relatedEntity.name}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
