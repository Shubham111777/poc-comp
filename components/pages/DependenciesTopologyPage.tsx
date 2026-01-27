'use client';

import { useState, useMemo } from 'react';
import DependencyGraph from '@/components/dependencies/DependencyGraph';

const mockDependencies = [
  {
    id: 'eapi',
    name: 'EAPI Service',
    team: 'EAPI Team',
    zone: 'MZ',
    upstream: ['Mule Gateway', 'NGINX Proxy'],
    downstream: ['RH AMQ Queue', 'Backend Service 1'],
    externalDeps: [],
  },
  {
    id: 'papi',
    name: 'PAPI Service',
    team: 'PAPI Team',
    zone: 'MZ',
    upstream: ['Mule Gateway', 'NGINX Proxy'],
    downstream: ['RH AMQ Queue 2'],
    externalDeps: [],
  },
  {
    id: 'backend-1',
    name: 'Backend Service 1',
    team: 'Backend Team',
    zone: 'Internal',
    upstream: ['RH AMQ Queue', 'EAPI Service'],
    downstream: [],
    externalDeps: ['Database Cluster', 'Cache Service'],
  },
  {
    id: 'mule-gw',
    name: 'Mule Gateway',
    team: 'Integration Team',
    zone: 'MZ',
    upstream: ['NGINX Proxy', 'DMZ Firewall'],
    downstream: ['EAPI Service', 'PAPI Service', 'SAPI Service'],
    externalDeps: [],
  },
];

export default function DependenciesTopologyPage() {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [teamFilter, setTeamFilter] = useState<string>('All');
  const [zoneFilter, setZoneFilter] = useState<string>('All');

  const teams = ['All', ...Array.from(new Set(mockDependencies.map(dep => dep.team)))];
  const zones = ['All', 'External', 'DMZ', 'MZ', 'Internal'];

  const filteredDependencies = mockDependencies.filter(dep => {
    return (teamFilter === 'All' || dep.team === teamFilter) &&
           (zoneFilter === 'All' || dep.zone === zoneFilter);
  });

  const selectedDependency = mockDependencies.find(dep => dep.id === selectedService);

  // Prepare graph nodes and edges - must be at top level (not conditional)
  const graphNodes = useMemo(() => {
    if (!selectedDependency) return [];
    // Create graph nodes from all dependencies
    const allNodes = mockDependencies.map(dep => ({
      id: dep.id,
      name: dep.name,
      type: 'service' as const,
      status: dep.id === 'eapi' ? 'down' as const : dep.id === 'backend-1' ? 'degraded' as const : 'healthy' as const,
    }));
    // Add external dependencies as nodes
    const externalNodes = selectedDependency.externalDeps.map((ext, idx) => ({
      id: `external-${idx}`,
      name: ext,
      type: 'external' as const,
      status: 'healthy' as const,
    }));
    return [...allNodes, ...externalNodes];
  }, [selectedDependency]);

  const graphEdges = useMemo(() => {
    if (!selectedDependency) return [];
    const edges: Array<{ from: string; to: string; type: 'upstream' | 'downstream' }> = [];
    // Add upstream edges
    selectedDependency.upstream.forEach(up => {
      const upstreamDep = mockDependencies.find(d => d.name === up);
      if (upstreamDep) {
        edges.push({ from: upstreamDep.id, to: selectedDependency.id, type: 'upstream' });
      }
    });
    // Add downstream edges
    selectedDependency.downstream.forEach(down => {
      const downstreamDep = mockDependencies.find(d => d.name === down);
      if (downstreamDep) {
        edges.push({ from: selectedDependency.id, to: downstreamDep.id, type: 'downstream' });
      }
    });
    // Add external dependency edges
    selectedDependency.externalDeps.forEach((ext, idx) => {
      edges.push({ from: selectedDependency.id, to: `external-${idx}`, type: 'downstream' });
    });
    return edges;
  }, [selectedDependency]);

  const calculateBlastRadius = (serviceId: string): string[] => {
    const service = mockDependencies.find(dep => dep.id === serviceId);
    if (!service) return [];

    const impacted: string[] = [];
    const visited = new Set<string>();

    const traverseDownstream = (id: string) => {
      if (visited.has(id)) return;
      visited.add(id);

      const dep = mockDependencies.find(d => d.id === id);
      if (dep) {
        dep.downstream.forEach(downId => {
          if (!impacted.includes(downId)) {
            impacted.push(downId);
            traverseDownstream(downId);
          }
        });
      }
    };

    traverseDownstream(serviceId);
    return impacted;
  };

  return (
    <div className="h-full flex">
      {/* Dependency List - 50% */}
      <div className="w-[50%] border-r border-[var(--border-color)] overflow-y-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">Dependencies & Topology</h1>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Expose service dependencies and hidden coupling
          </p>

          {/* Filters */}
          <div className="flex gap-4">
            <div>
              <label className="text-xs text-[var(--text-secondary)] mb-1 block">Team</label>
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--background)] text-sm"
              >
                {teams.map(team => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)] mb-1 block">Zone</label>
              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--background)] text-sm"
              >
                {zones.map(zone => (
                  <option key={zone} value={zone}>{zone}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredDependencies.map((dep) => (
            <div
              key={dep.id}
              onClick={() => setSelectedService(dep.id)}
              className={`bg-[var(--surface)] dark:bg-gray-800 border rounded-lg p-4 cursor-pointer transition-all ${
                selectedService === dep.id
                  ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'border-[var(--border-color)] hover:border-blue-300'
              }`}
            >
              <h3 className="text-lg font-semibold mb-2">{dep.name}</h3>
              <div className="flex gap-2 mb-3">
                <span className="px-2 py-1 rounded text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                  {dep.team}
                </span>
                <span className="px-2 py-1 rounded text-xs bg-[var(--surface)] dark:bg-gray-700 text-gray-800 dark:text-gray-300">
                  {dep.zone}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[var(--text-secondary)] mb-1">Upstream</div>
                  <div className="font-medium">{dep.upstream.length} services</div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)] mb-1">Downstream</div>
                  <div className="font-medium">{dep.downstream.length} services</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Panel - 50% */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedDependency ? (
          <>
            <h2 className="text-xl font-bold mb-4">{selectedDependency.name}</h2>

            {/* Upstream Dependencies */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Upstream Dependencies</h3>
              <div className="space-y-2">
                {selectedDependency.upstream.length > 0 ? (
                  selectedDependency.upstream.map((upstream, idx) => (
                    <div key={idx} className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                      <div className="text-sm font-medium">{upstream}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">Depends on this service</div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-[var(--text-secondary)]">No upstream dependencies</div>
                )}
              </div>
            </div>

            {/* Downstream Dependencies */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Downstream Dependencies</h3>
              <div className="space-y-2">
                {selectedDependency.downstream.length > 0 ? (
                  selectedDependency.downstream.map((downstream, idx) => (
                    <div key={idx} className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-3">
                      <div className="text-sm font-medium">{downstream}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">This service depends on</div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-[var(--text-secondary)]">No downstream dependencies</div>
                )}
              </div>
            </div>

            {/* External Dependencies */}
            {selectedDependency.externalDeps.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold mb-3">External Dependencies</h3>
                <div className="space-y-2">
                  {selectedDependency.externalDeps.map((external, idx) => (
                    <div key={idx} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded p-3">
                      <div className="text-sm font-medium">{external}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">External dependency</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* What-if Analysis */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">What-if Analysis</h3>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="text-sm font-medium mb-2">
                  If {selectedDependency.name} fails, what breaks?
                </div>
                <div className="space-y-2 mt-3">
                  {calculateBlastRadius(selectedDependency.id).length > 0 ? (
                    calculateBlastRadius(selectedDependency.id).map((service, idx) => (
                      <div key={idx} className="text-sm bg-[var(--surface)] dark:bg-gray-800 rounded px-3 py-2">
                        {service}
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-[var(--text-secondary)]">
                      No downstream services would be impacted
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Dependency Graph */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Dependency Graph</h3>
              <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4 overflow-hidden">
                {selectedDependency && graphNodes.length > 0 ? (
                  <DependencyGraph
                    nodes={graphNodes}
                    edges={graphEdges}
                    selectedNodeId={selectedService}
                    onNodeClick={(nodeId) => {
                      if (nodeId.startsWith('external-')) return;
                      setSelectedService(nodeId);
                    }}
                  />
                ) : (
                  <div className="h-64 flex items-center justify-center text-[var(--text-secondary)]">
                    Select a service to view dependency graph
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-[var(--text-secondary)] mt-20">
            <p>Select a service to view dependency information</p>
          </div>
        )}
      </div>
    </div>
  );
}
