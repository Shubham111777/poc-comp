'use client';

import { TraceFilters, TraceStatus, ComponentType } from '@/types/traces';

interface TracesFiltersProps {
  filters: TraceFilters;
  onFiltersChange: (filters: TraceFilters) => void;
}

export default function TracesFilters({
  filters,
  onFiltersChange,
}: TracesFiltersProps) {
  const updateFilter = <K extends keyof TraceFilters>(key: K, value: TraceFilters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleStatus = (status: TraceStatus) => {
    const newStatus = filters.status.includes(status)
      ? filters.status.filter((s) => s !== status)
      : [...filters.status, status];
    updateFilter('status', newStatus);
  };

  const toggleComponent = (component: ComponentType) => {
    const newComponents = filters.componentType.includes(component)
      ? filters.componentType.filter((c) => c !== component)
      : [...filters.componentType, component];
    updateFilter('componentType', newComponents);
  };

  const statusOptions: TraceStatus[] = ['SUCCESS', 'ERROR', 'TIMEOUT'];
  const componentTypes: ComponentType[] = ['INGRESS', 'LOAD_BALANCER', 'NODE', 'POD', 'CONTAINER', 'SERVICE'];

  const getStatusColor = (status: TraceStatus) => {
    switch (status) {
      case 'ERROR': return 'bg-[var(--status-critical)]';
      case 'TIMEOUT': return 'bg-[var(--status-degraded)]';
      case 'SUCCESS': return 'bg-[var(--status-healthy)]';
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4 shadow-sm mb-6">
      <h3 className="text-sm font-semibold text-[var(--foreground)] mb-4">Filters</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Status */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Status</label>
          <div className="flex flex-wrap gap-1.5">
            {statusOptions.map((status) => (
              <button
                key={status}
                onClick={() => toggleStatus(status)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  filters.status.includes(status)
                    ? `${getStatusColor(status)} text-white`
                    : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Component Type */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Component</label>
          <div className="flex flex-wrap gap-1.5">
            {componentTypes.map((component) => (
              <button
                key={component}
                onClick={() => toggleComponent(component)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  filters.componentType.includes(component)
                    ? 'bg-blue-600 text-white'
                    : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                {component}
              </button>
            ))}
          </div>
        </div>

        {/* Latency Range */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Latency (ms)</label>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.latencyMin || ''}
              onChange={(e) => updateFilter('latencyMin', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.latencyMax || ''}
              onChange={(e) => updateFilter('latencyMax', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Duration Range */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Duration (ms)</label>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.durationMin || ''}
              onChange={(e) => updateFilter('durationMin', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.durationMax || ''}
              onChange={(e) => updateFilter('durationMax', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Keyword Search */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Keyword Search</label>
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => updateFilter('keyword', e.target.value)}
            placeholder="Search traces..."
            className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
}
