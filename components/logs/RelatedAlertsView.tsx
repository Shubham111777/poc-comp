'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface RelatedAlertsViewProps {
  logId: string;
  alertCount: number;
}

export default function RelatedAlertsView({ logId, alertCount }: RelatedAlertsViewProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  // Mock related alerts data
  const mockAlerts = [
    {
      id: 'alert-1',
      severity: 'critical',
      title: 'Database Connection Pool Exhausted',
      component: 'EAPI Service',
      timestamp: new Date(Date.now() - 120000),
      status: 'active',
    },
    {
      id: 'alert-2',
      severity: 'warning',
      title: 'High Error Rate Detected',
      component: 'EAPI Service',
      timestamp: new Date(Date.now() - 115000),
      status: 'active',
    },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const handleViewAll = () => {
    router.push(`/alerts?logId=${logId}`);
  };

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        View All Related Alerts ({alertCount}) →
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold">Related Alerts</h4>
        <button
          onClick={() => setExpanded(false)}
          className="text-xs text-[var(--text-secondary)] hover:text-[var(--foreground)]"
        >
          Collapse
        </button>
      </div>
      <div className="space-y-2">
        {mockAlerts.map((alert) => (
          <div
            key={alert.id}
            className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 border border-[var(--border-color)] cursor-pointer hover:border-blue-300 transition-colors"
            onClick={() => router.push(`/alerts?alertId=${alert.id}`)}
          >
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                  {alert.severity.toUpperCase()}
                </span>
                <span className="text-sm font-medium">{alert.title}</span>
              </div>
              <span className="text-xs text-[var(--text-secondary)]">
                {alert.timestamp.toLocaleTimeString()}
              </span>
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Component: {alert.component}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={handleViewAll}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors mt-2"
      >
        View All Alerts Page →
      </button>
    </div>
  );
}
