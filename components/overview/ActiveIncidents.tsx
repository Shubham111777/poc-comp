'use client';

import { useRouter } from 'next/navigation';
import { Incident } from '@/types/infra';

interface ActiveIncidentsProps {
  data: Incident[];
}

export default function ActiveIncidents({ data }: ActiveIncidentsProps) {
  const router = useRouter();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-[var(--status-critical)]';
      case 'HIGH':
        return 'bg-[var(--status-degraded)]';
      case 'MEDIUM':
        return 'bg-yellow-600';
      case 'LOW':
        return 'bg-[var(--status-maintenance)]';
      default:
        return 'bg-[var(--status-unknown)]';
    }
  };

  const topIncidents = data.slice(0, 3);

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Active Incidents</h2>
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
            title="Currently active incidents with severity, status, blast radius, and ownership information"
          >
            ℹ️
          </button>
        </div>
        {data.length > 3 && (
          <button
            onClick={() => router.push('/operations/incidents')}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            View All ({data.length})
          </button>
        )}
      </div>

      <div className="space-y-3">
        {topIncidents.length === 0 ? (
          <div className="text-center py-8 text-[var(--text-secondary)]">No active incidents</div>
        ) : (
          topIncidents.map((incident) => (
            <div
              key={incident.id}
              className="cursor-pointer p-4 rounded-lg border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
              onClick={() => router.push(`/operations/incidents/${incident.id}`)}
            >
              <div className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full ${getSeverityColor(incident.severity)} mt-2`}></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-semibold text-[var(--foreground)]">{incident.id}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${getSeverityColor(incident.severity)} text-white`}>
                      {incident.severity}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      incident.status === 'ACKNOWLEDGED' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' :
                      incident.status === 'MITIGATED' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                      incident.status === 'RESOLVED' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                      'bg-[var(--surface)] text-gray-700 dark:text-gray-300'
                    }`}>
                      {incident.status}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">{incident.duration}</span>
                  </div>
                  <div className="text-sm text-[var(--foreground)] mb-2">{incident.description}</div>
                  
                  {/* Blast Radius */}
                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] mb-2">
                    <span>Servers: {incident.blastRadius.serversAffected}</span>
                    {incident.blastRadius.nodesAffected > 0 && <span>Nodes: {incident.blastRadius.nodesAffected}</span>}
                    {incident.blastRadius.podsAffected > 0 && <span>Pods: {incident.blastRadius.podsAffected}</span>}
                    {incident.blastRadius.servicesImpacted.length > 0 && (
                      <span>Services: {incident.blastRadius.servicesImpacted.slice(0, 2).join(', ')}</span>
                    )}
                  </div>

                  {/* Ownership */}
                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] mb-2">
                    <span>Team: {incident.ownership.assignedTeam}</span>
                    <span>On-call: {incident.ownership.onCallGroup}</span>
                    {incident.acknowledgement && (
                      <span className="text-green-600 dark:text-green-400">
                        ✓ Acknowledged by {incident.acknowledgement.acknowledgedBy}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                    <span>Sources: {incident.sources.join(', ')}</span>
                    {incident.suppressed && (
                      <span className="text-yellow-600 dark:text-yellow-400">🔕 Suppressed</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
