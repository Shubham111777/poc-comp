'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

const mockIncidents = [
  {
    id: 'inc-1',
    title: 'EAPI Service Down',
    severity: 'critical',
    status: 'investigating',
    createdAt: new Date(Date.now() - 3600000),
    updatedAt: new Date(Date.now() - 300000),
    impactedComponents: ['EAPI Service', 'External API Consumer'],
    affectedServices: ['EAPI Gateway', 'Backend Service 1'],
    description: 'EAPI Service is completely down, causing 100% failure rate for all EAPI requests.',
    eventTimeline: [
      { time: new Date(Date.now() - 3600000), event: 'Alert triggered: EAPI Service health check failed' },
      { time: new Date(Date.now() - 3300000), event: 'Team notified: EAPI Team' },
      { time: new Date(Date.now() - 3000000), event: 'Investigation started' },
      { time: new Date(Date.now() - 300000), event: 'Root cause identified: Database connection pool exhausted' },
    ],
    // Correlation data
    api: 'EAPI Gateway',
    service: 'EAPI Service',
    traceId: 'trace-eapi-12345',
    host: 'eapi-server-01',
  },
  {
    id: 'inc-2',
    title: 'DMZ Firewall Degraded Performance',
    severity: 'warning',
    status: 'open',
    createdAt: new Date(Date.now() - 7200000),
    updatedAt: new Date(Date.now() - 7200000),
    impactedComponents: ['DMZ Firewall'],
    affectedServices: ['NGINX Proxy', 'Mule Gateway'],
    description: 'DMZ Firewall showing increased packet drop rate (2.3%) and higher latency.',
    eventTimeline: [
      { time: new Date(Date.now() - 7200000), event: 'Alert triggered: Packet drop rate exceeded threshold' },
    ],
    // Correlation data
    service: 'DMZ Firewall',
    host: 'fw-dmz-01',
  },
  {
    id: 'inc-3',
    title: 'Message Queue Depth Critical',
    severity: 'warning',
    status: 'resolved',
    createdAt: new Date(Date.now() - 86400000),
    resolvedAt: new Date(Date.now() - 82800000),
    updatedAt: new Date(Date.now() - 82800000),
    impactedComponents: ['RH AMQ Queue'],
    affectedServices: ['Backend Service 1'],
    description: 'Queue depth exceeded 10,000 messages threshold. Consumer lag increased significantly.',
    eventTimeline: [
      { time: new Date(Date.now() - 86400000), event: 'Alert triggered: Queue depth threshold exceeded' },
      { time: new Date(Date.now() - 84000000), event: 'Team notified: Middleware Team' },
      { time: new Date(Date.now() - 82800000), event: 'Issue resolved: Consumer scaled up' },
    ],
    // Correlation data
    service: 'RH AMQ Queue',
    host: 'mq-server-01',
  },
];

export default function AlertsIncidentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedIncident, setSelectedIncident] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Handle alertId from query params (e.g., from notification "View" button)
  useEffect(() => {
    const alertId = searchParams.get('alertId');
    if (alertId) {
      // Map alert IDs to incident IDs
      const alertToIncidentMap: Record<string, string> = {
        'alert-1': 'inc-1', // EAPI Service Down
        'alert-2': 'inc-2', // DMZ Firewall Degraded
        'alert-3': 'inc-3', // Message Queue Depth Critical
      };
      const incidentId = alertToIncidentMap[alertId];
      if (incidentId) {
        setSelectedIncident(incidentId);
        // Scroll to the selected incident after a short delay to ensure it's rendered
        setTimeout(() => {
          const element = document.getElementById(`incident-${incidentId}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      }
    }
  }, [searchParams]);

  const statuses = ['All', 'open', 'investigating', 'resolved'];
  const filteredIncidents = statusFilter === 'All'
    ? mockIncidents
    : mockIncidents.filter(inc => inc.status === statusFilter || inc.id === selectedIncident);

  const activeIncidents = mockIncidents.filter(inc => inc.status !== 'resolved');
  const historicalIncidents = mockIncidents.filter(inc => inc.status === 'resolved');

  const selectedIncidentData = mockIncidents.find(inc => inc.id === selectedIncident);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'info':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'investigating':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'resolved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  // Correlation navigation handlers
  const handleViewMetrics = (incident: typeof mockIncidents[0]) => {
    const params = new URLSearchParams();
    if (incident.service) params.set('service', incident.service);
    if (incident.api) params.set('api', incident.api);
    if (incident.createdAt) {
      const timeRange = Math.floor((Date.now() - incident.createdAt.getTime()) / 1000 / 60); // minutes
      params.set('time', `${timeRange}m`);
    }
    
    // Navigate to Infrastructure Health for server metrics, or API Operations for API metrics
    if (incident.api) {
      router.push(`/api?${params.toString()}`);
    } else {
      router.push(`/infrastructure?${params.toString()}`);
    }
  };

  const handleViewTraces = (incident: typeof mockIncidents[0]) => {
    const params = new URLSearchParams();
    if (incident.service) params.set('service', incident.service);
    if (incident.api) params.set('api', incident.api);
    if (incident.createdAt) {
      const timeRange = Math.floor((Date.now() - incident.createdAt.getTime()) / 1000 / 60);
      params.set('time', `${timeRange}m`);
    }
    // Navigate to Logs page with trace filter (trace explorer functionality)
    router.push(`/logs?${params.toString()}&view=traces`);
  };

  const handleViewLogs = (incident: typeof mockIncidents[0]) => {
    const params = new URLSearchParams();
    if (incident.service) params.set('component', incident.service);
    if (incident.traceId) params.set('traceId', incident.traceId);
    router.push(`/logs?${params.toString()}`);
  };

  const handleViewAPI = (incident: typeof mockIncidents[0]) => {
    if (incident.api) {
      const apiMap: Record<string, string> = {
        'EAPI Gateway': 'api-eapi',
        'PAPI Gateway': 'api-papi',
        'SAPI Gateway': 'api-sapi',
      };
      const apiId = apiMap[incident.api] || incident.api.toLowerCase().replace(/\s+/g, '-');
      router.push(`/api?api=${apiId}`);
    }
  };

  const handleViewServer = (incident: typeof mockIncidents[0]) => {
    if (incident.host) {
      router.push(`/infrastructure?host=${incident.host}`);
    }
  };

  const handleViewInFlow = (component: string) => {
    const componentMap: Record<string, string> = {
      'EAPI Service': 'eapi-cluster',
      'External API Consumer': 'consumer-glb',
      'DMZ Firewall': 'fw-1',
      'RH AMQ Queue': 'mq-1',
    };
    const componentId = componentMap[component] || component.toLowerCase().replace(/\s+/g, '-');
    router.push(`/?component=${componentId}`);
  };

  return (
    <div className="h-full flex">
      {/* Incident List - 60% */}
      <div className="w-[60%] border-r border-[var(--border-color)] overflow-y-auto">
        <div className="p-6 border-b border-[var(--border-color)] sticky top-0 bg-[var(--background)] z-10">
          <h1 className="text-2xl font-bold mb-2">Alerts & Incidents</h1>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Single operational view of active and historical incidents
          </p>

          <div className="flex gap-2">
            {statuses.map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Active Incidents */}
        {statusFilter === 'All' || statusFilter !== 'resolved' ? (
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Active Incidents ({activeIncidents.length})</h2>
            <div className="space-y-4">
              {activeIncidents.map((incident) => (
                <div
                  key={incident.id}
                  id={`incident-${incident.id}`}
                  onClick={() => setSelectedIncident(incident.id)}
                  className={`bg-[var(--surface)] dark:bg-gray-800 border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedIncident === incident.id
                      ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                      : 'border-[var(--border-color)] hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold">{incident.title}</h3>
                    <div className="flex gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getSeverityColor(incident.severity)}`}>
                        {incident.severity.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(incident.status)}`}>
                        {incident.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-3">{incident.description}</p>
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>Created: {incident.createdAt.toLocaleString('en-US', { 
                      year: 'numeric', 
                      month: 'numeric', 
                      day: 'numeric', 
                      hour: 'numeric', 
                      minute: '2-digit', 
                      second: '2-digit', 
                      hour12: true 
                    })}</span>
                    <span>{incident.impactedComponents.length} components affected</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Historical Incidents */}
        {statusFilter === 'All' || statusFilter === 'resolved' ? (
          <div className="p-6 border-t border-[var(--border-color)]">
            <h2 className="text-lg font-semibold mb-4">Historical Incidents ({historicalIncidents.length})</h2>
            <div className="space-y-4">
              {historicalIncidents.map((incident) => (
                <div
                  key={incident.id}
                  id={`incident-${incident.id}`}
                  onClick={() => setSelectedIncident(incident.id)}
                  className={`bg-[var(--surface)] dark:bg-gray-800 border rounded-lg p-4 cursor-pointer transition-all opacity-75 ${
                    selectedIncident === incident.id
                      ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                      : 'border-[var(--border-color)] hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold">{incident.title}</h3>
                    <div className="flex gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getSeverityColor(incident.severity)}`}>
                        {incident.severity.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(incident.status)}`}>
                        RESOLVED
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-3">{incident.description}</p>
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>Resolved: {incident.resolvedAt?.toLocaleString('en-US', { 
                      year: 'numeric', 
                      month: 'numeric', 
                      day: 'numeric', 
                      hour: 'numeric', 
                      minute: '2-digit', 
                      second: '2-digit', 
                      hour12: true 
                    })}</span>
                    <span>{incident.impactedComponents.length} components affected</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Detail Panel - 40% */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedIncidentData ? (
          <>
            <h2 className="text-xl font-bold mb-4">{selectedIncidentData.title}</h2>

            <div className="space-y-4 mb-6">
              <div className="flex gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium border ${getSeverityColor(selectedIncidentData.severity)}`}>
                  {selectedIncidentData.severity.toUpperCase()}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedIncidentData.status)}`}>
                  {selectedIncidentData.status.toUpperCase()}
                </span>
              </div>

              <div>
                <div className="text-xs text-[var(--text-secondary)] mb-1">Description</div>
                <div className="text-sm">{selectedIncidentData.description}</div>
              </div>

              <div>
                <div className="text-xs text-[var(--text-secondary)] mb-1">Created</div>
                <div className="text-sm">{selectedIncidentData.createdAt.toLocaleString('en-US', { 
                  year: 'numeric', 
                  month: 'numeric', 
                  day: 'numeric', 
                  hour: 'numeric', 
                  minute: '2-digit', 
                  second: '2-digit', 
                  hour12: true 
                })}</div>
              </div>

              {selectedIncidentData.resolvedAt && (
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Resolved</div>
                  <div className="text-sm">{selectedIncidentData.resolvedAt.toLocaleString('en-US', { 
                    year: 'numeric', 
                    month: 'numeric', 
                    day: 'numeric', 
                    hour: 'numeric', 
                    minute: '2-digit', 
                    second: '2-digit', 
                    hour12: true 
                  })}</div>
                </div>
              )}
            </div>

            {/* Correlation Actions */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Correlation Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleViewMetrics(selectedIncidentData)}
                  className="px-3 py-2 text-sm border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors text-left"
                  disabled={!selectedIncidentData.service && !selectedIncidentData.api}
                >
                  <div className="font-medium">View Metrics</div>
                  <div className="text-xs text-[var(--text-secondary)]">Server / API Metrics</div>
                </button>
                <button
                  onClick={() => handleViewTraces(selectedIncidentData)}
                  className="px-3 py-2 text-sm border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors text-left"
                  disabled={!selectedIncidentData.service && !selectedIncidentData.api}
                >
                  <div className="font-medium">View Traces</div>
                  <div className="text-xs text-[var(--text-secondary)]">Trace Explorer</div>
                </button>
                <button
                  onClick={() => handleViewLogs(selectedIncidentData)}
                  className="px-3 py-2 text-sm border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors text-left"
                  disabled={!selectedIncidentData.service}
                >
                  <div className="font-medium">View Logs</div>
                  <div className="text-xs text-[var(--text-secondary)]">Log Explorer</div>
                </button>
                {selectedIncidentData.api && (
                  <button
                    onClick={() => handleViewAPI(selectedIncidentData)}
                    className="px-3 py-2 text-sm border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="font-medium">View API</div>
                    <div className="text-xs text-[var(--text-secondary)]">API Detail Page</div>
                  </button>
                )}
                {selectedIncidentData.host && (
                  <button
                    onClick={() => handleViewServer(selectedIncidentData)}
                    className="px-3 py-2 text-sm border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="font-medium">View Server</div>
                    <div className="text-xs text-[var(--text-secondary)]">Server Detail</div>
                  </button>
                )}
              </div>
            </div>

            {/* Impacted Components */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Impacted Components</h3>
              <div className="space-y-2">
                {selectedIncidentData.impactedComponents.map((component, idx) => (
                  <div key={idx} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium">{component}</div>
                      <button
                        onClick={() => handleViewInFlow(component)}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        View in Flow →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Affected Services */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Affected Services</h3>
              <div className="space-y-2">
                {selectedIncidentData.affectedServices.map((service, idx) => (
                  <div key={idx} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded p-3">
                    <div className="text-sm font-medium">{service}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Event Timeline */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Event Timeline</h3>
              <div className="space-y-3">
                {selectedIncidentData.eventTimeline.map((event, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-600" />
                      {idx < selectedIncidentData.eventTimeline.length - 1 && (
                        <div className="w-0.5 h-12 bg-gray-300 dark:bg-gray-700" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">
                        {event.time.toLocaleString('en-US', { 
                          year: 'numeric', 
                          month: 'numeric', 
                          day: 'numeric', 
                          hour: 'numeric', 
                          minute: '2-digit', 
                          second: '2-digit', 
                          hour12: true 
                        })}
                      </div>
                      <div className="text-sm">{event.event}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-[var(--text-secondary)] mt-20">
            <p>Select an incident to view detailed information</p>
          </div>
        )}
      </div>
    </div>
  );
}
