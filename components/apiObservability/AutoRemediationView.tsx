'use client';

import { AutoRemediation, RemediationAction } from '@/types/apiObservability';

// Mock data generator
const generateAutoRemediation = (): AutoRemediation => {
  const now = new Date();
  return {
    enabled: false, // Future scope - not enabled yet
    availableActions: [
      {
        id: 'remed-001',
        type: 'autoscaling',
        description: 'Auto-scale service when P95 latency > 200ms for 5 minutes',
        conditions: ['P95 latency > 200ms', 'Duration > 5 minutes', 'Traffic impact > 10%'],
        status: 'disabled',
      },
      {
        id: 'remed-002',
        type: 'feature_flag_rollback',
        description: 'Automatically rollback feature flag if error rate > 2%',
        conditions: ['Error rate > 2%', 'Feature flag enabled', 'Duration > 2 minutes'],
        status: 'disabled',
      },
      {
        id: 'remed-003',
        type: 'traffic_throttling',
        description: 'Throttle traffic from noisy neighbor clients',
        conditions: ['Client error rate > 10%', 'Client contribution > 20%'],
        status: 'disabled',
      },
      {
        id: 'remed-004',
        type: 'kill_switch',
        description: 'Enable kill switch for critical API if SLA breach detected',
        conditions: ['SLA breach active', 'Error rate > 5%', 'Duration > 10 minutes'],
        status: 'disabled',
      },
      {
        id: 'remed-005',
        type: 'circuit_breaker',
        description: 'Open circuit breaker for external dependency if timeout rate > 50%',
        conditions: ['External API timeout rate > 50%', 'Duration > 3 minutes'],
        status: 'disabled',
      },
    ],
    recentExecutions: [],
    futureEnhancements: [
      'Machine learning-based anomaly detection for auto-remediation triggers',
      'Integration with deployment systems for automatic rollbacks',
      'A/B testing framework for remediation actions',
      'Cost-aware auto-scaling (consider cloud costs)',
      'Multi-region failover automation',
      'Gradual rollout of remediation actions (canary deployments)',
      'Human-in-the-loop approval for critical remediations',
      'Remediation action effectiveness tracking and learning',
    ],
  };
};

export default function AutoRemediationView() {
  const remediation = generateAutoRemediation();

  const getActionTypeColor = (type: string) => {
    switch (type) {
      case 'autoscaling':
        return 'bg-blue-100 text-blue-800';
      case 'feature_flag_rollback':
        return 'bg-green-100 text-green-800';
      case 'traffic_throttling':
        return 'bg-yellow-100 text-yellow-800';
      case 'kill_switch':
        return 'bg-red-100 text-red-800';
      case 'circuit_breaker':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'enabled':
        return 'bg-green-100 text-green-800';
      case 'disabled':
        return 'bg-gray-100 text-gray-800';
      case 'testing':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-yellow-900 mb-2">⚠️ Future Scope: Auto-Remediation</h3>
        <div className="text-xs text-yellow-800 space-y-1">
          <p><strong>Status:</strong> This feature is planned for future implementation. No logic is currently implemented.</p>
          <p><strong>Purpose:</strong> Automatically remediate common issues without human intervention.</p>
          <p><strong>Safety:</strong> All auto-remediation actions will require careful testing and gradual rollout.</p>
        </div>
      </div>

      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Auto-Remediation Status</h3>
          <div className="mt-2">
            <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(remediation.enabled ? 'enabled' : 'disabled')}`}>
              {remediation.enabled ? 'ENABLED' : 'DISABLED'}
            </span>
          </div>
        </div>

        {/* Available Actions */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold mb-3">Available Remediation Actions</h4>
          <div className="space-y-3">
            {remediation.availableActions.map((action) => (
              <div key={action.id} className="border border-(--border-color) rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getActionTypeColor(action.type)}`}>
                        {action.type.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(action.status)}`}>
                        {action.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm font-medium mb-2">{action.description}</div>
                    <div className="text-xs text-(--text-secondary) mb-2">Conditions:</div>
                    <ul className="list-disc list-inside text-xs text-(--text-secondary) space-y-1">
                      {action.conditions.map((condition, cIdx) => (
                        <li key={cIdx}>{condition}</li>
                      ))}
                    </ul>
                    {action.successRate !== undefined && (
                      <div className="mt-2 text-xs">
                        <span className="font-semibold">Success Rate:</span> {action.successRate}%
                      </div>
                    )}
                    {action.lastExecuted && (
                      <div className="mt-2 text-xs text-(--text-secondary)">
                        Last Executed: {action.lastExecuted.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Executions */}
        {remediation.recentExecutions.length > 0 ? (
          <div className="mb-6">
            <h4 className="text-sm font-semibold mb-3">Recent Executions</h4>
            <div className="space-y-2">
              {remediation.recentExecutions.map((exec, idx) => (
                <div key={idx} className="border border-(--border-color) rounded-lg p-3">
                  <div className="text-sm">
                    <span className="font-semibold">{exec.actionId}</span> - {exec.result}
                  </div>
                  <div className="text-xs text-(--text-secondary) mt-1">
                    {exec.timestamp.toLocaleString()} | Triggered by: {exec.triggeredBy}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-sm text-(--text-secondary)">
            No recent executions. Auto-remediation is not yet enabled.
          </div>
        )}

        {/* Future Enhancements */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Future Enhancements</h4>
          <div className="space-y-2">
            {remediation.futureEnhancements.map((enhancement, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-(--text-secondary)">
                <span>•</span>
                <span>{enhancement}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
