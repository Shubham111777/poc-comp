'use client';

import { AlertDeduplication, Alert, AlertGrouping } from '@/types/apiObservability';

// Mock data generator
const generateAlertDeduplication = (): AlertDeduplication => {
  const now = new Date();
  return {
    totalAlerts: 45,
    uniqueProblems: 3,
    deduplicationRatio: 0.067, // 3 problems / 45 alerts
    groupedAlerts: [
      {
        problemId: 'prob-001',
        rootCauseAlert: 'alert-123',
        symptomAlerts: ['alert-124', 'alert-125', 'alert-126', 'alert-127', 'alert-128', 'alert-129', 'alert-130'],
        totalAlerts: 8,
        deduplicationRatio: 0.125, // 1 problem / 8 alerts
      },
      {
        problemId: 'prob-002',
        rootCauseAlert: 'alert-131',
        symptomAlerts: ['alert-132', 'alert-133', 'alert-134'],
        totalAlerts: 4,
        deduplicationRatio: 0.25,
      },
      {
        problemId: 'prob-003',
        rootCauseAlert: 'alert-135',
        symptomAlerts: ['alert-136', 'alert-137'],
        totalAlerts: 3,
        deduplicationRatio: 0.33,
      },
    ],
    suppressedAlerts: [
      {
        id: 'alert-supp-001',
        title: 'Duplicate: High CPU on server-01',
        severity: 'medium',
        status: 'suppressed',
        timestamp: new Date(now.getTime() - 10 * 60 * 1000),
        metric: 'cpu_usage',
        threshold: 80,
        currentValue: 85,
        isDuplicate: true,
        groupedInto: 'prob-001',
        isSymptom: true,
        rootCauseAlert: 'alert-123',
      },
    ],
  };
};

export default function AlertDeduplicationView() {
  const dedup = generateAlertDeduplication();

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

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Alert Deduplication & Noise Reduction</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Problem:</strong> One incident can trigger 10+ alerts (symptoms), creating noise and alert fatigue.</p>
          <p><strong>Solution:</strong> Group alerts into problems. Identify root-cause alerts vs symptom alerts.</p>
          <p><strong>Goal:</strong> One problem, not 10 alerts. Engineers see the problem, not individual alerts.</p>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Deduplication Summary</h3>
        <div className="grid grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Total Alerts</div>
            <div className="text-3xl font-bold">{dedup.totalAlerts}</div>
          </div>
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Unique Problems</div>
            <div className="text-3xl font-bold text-green-600">{dedup.uniqueProblems}</div>
          </div>
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Deduplication Ratio</div>
            <div className="text-3xl font-bold text-blue-600">
              {(dedup.deduplicationRatio * 100).toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Noise Reduction</div>
            <div className="text-3xl font-bold text-purple-600">
              {((1 - dedup.deduplicationRatio) * 100).toFixed(1)}%
            </div>
          </div>
        </div>
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-xs">
          <strong>Result:</strong> {dedup.totalAlerts} alerts reduced to {dedup.uniqueProblems} problems. 
          Engineers see {Math.round((1 - dedup.deduplicationRatio) * 100)}% fewer notifications.
        </div>
      </div>

      {/* Alert Groupings */}
      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Alert Groupings</h3>
        <div className="space-y-4">
          {dedup.groupedAlerts.map((group, idx) => (
            <div key={idx} className="border border-(--border-color) rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">Problem: {group.problemId}</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                      {group.totalAlerts} alerts → 1 problem
                    </span>
                  </div>
                  <div className="text-xs text-(--text-secondary)">
                    Deduplication: {(group.deduplicationRatio * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="p-2 bg-green-50 border border-green-200 rounded">
                  <div className="text-xs font-semibold text-green-800 mb-1">✓ Root Cause Alert</div>
                  <div className="text-sm">{group.rootCauseAlert}</div>
                </div>
                <div className="p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="text-xs font-semibold text-yellow-800 mb-1">Symptom Alerts ({group.symptomAlerts.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {group.symptomAlerts.map((alert, aIdx) => (
                      <span key={aIdx} className="px-2 py-0.5 bg-white border border-yellow-300 rounded text-xs">
                        {alert}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suppressed Alerts */}
      {dedup.suppressedAlerts.length > 0 && (
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Suppressed Alerts</h3>
          <div className="space-y-2">
            {dedup.suppressedAlerts.map((alert) => (
              <div key={alert.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{alert.title}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <span className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded text-xs">
                        SUPPRESSED
                      </span>
                    </div>
                    <div className="text-xs text-(--text-secondary)">
                      Grouped into: {alert.groupedInto} | Root cause: {alert.rootCauseAlert}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
