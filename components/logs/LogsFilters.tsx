'use client';

import { LogFilters, LogLevel, ErrorType } from '@/types/logs';

interface LogsFiltersProps {
  filters: LogFilters;
  onFiltersChange: (filters: LogFilters) => void;
  availableComponents: string[];
  availableHosts: string[];
  availablePods: string[];
  availableContainers: string[];
}

export default function LogsFilters({
  filters,
  onFiltersChange,
  availableComponents,
  availableHosts,
  availablePods,
  availableContainers,
}: LogsFiltersProps) {
  const updateFilter = <K extends keyof LogFilters>(key: K, value: LogFilters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleLevel = (level: LogLevel) => {
    const newLevels = filters.levels.includes(level)
      ? filters.levels.filter((l) => l !== level)
      : [...filters.levels, level];
    updateFilter('levels', newLevels);
  };

  const toggleErrorType = (type: ErrorType) => {
    const newTypes = filters.errorType.includes(type)
      ? filters.errorType.filter((t) => t !== type)
      : [...filters.errorType, type];
    updateFilter('errorType', newTypes);
  };

  const logLevels: LogLevel[] = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
  const errorTypes: ErrorType[] = ['DISK', 'OOM', 'NETWORK', 'AUTH', 'OTHER'];

  const getLevelColor = (level: LogLevel) => {
    switch (level) {
      case 'ERROR': return 'bg-[var(--log-error)]';
      case 'WARN': return 'bg-[var(--log-warn)]';
      case 'INFO': return 'bg-[var(--log-info)]';
      case 'DEBUG': return 'bg-[var(--log-debug)]';
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-4 shadow-sm mb-6">
      <h3 className="text-sm font-semibold text-[var(--foreground)] mb-4">Filters</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Log Level */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Log Level</label>
          <div className="flex flex-wrap gap-1.5">
            {logLevels.map((level) => (
              <button
                key={level}
                onClick={() => toggleLevel(level)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  filters.levels.includes(level)
                    ? `${getLevelColor(level)} text-white`
                    : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Error Type */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Error Type</label>
          <div className="flex flex-wrap gap-1.5">
            {errorTypes.map((type) => (
              <button
                key={type}
                onClick={() => toggleErrorType(type)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  filters.errorType.includes(type)
                    ? 'bg-purple-600 text-white'
                    : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Time Range */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Time Range</label>
          <select
            value={filters.timeRange}
            onChange={(e) => updateFilter('timeRange', e.target.value)}
            className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="15m">Last 15 minutes</option>
            <option value="1h">Last 1 hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>

        {/* Keyword Search */}
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Keyword Search</label>
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => updateFilter('keyword', e.target.value)}
            placeholder="Search logs..."
            className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Component */}
        {availableComponents.length > 0 && (
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Component</label>
            <select
              value={filters.component}
              onChange={(e) => updateFilter('component', e.target.value)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              {availableComponents.map((comp) => (
                <option key={comp} value={comp}>{comp}</option>
              ))}
            </select>
          </div>
        )}

        {/* Host */}
        {availableHosts.length > 0 && (
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Host</label>
            <select
              value={filters.host}
              onChange={(e) => updateFilter('host', e.target.value)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              {availableHosts.map((host) => (
                <option key={host} value={host}>{host}</option>
              ))}
            </select>
          </div>
        )}

        {/* Pod */}
        {availablePods.length > 0 && (
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Pod</label>
            <select
              value={filters.pod}
              onChange={(e) => updateFilter('pod', e.target.value)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              {availablePods.map((pod) => (
                <option key={pod} value={pod}>{pod}</option>
              ))}
            </select>
          </div>
        )}

        {/* Container */}
        {availableContainers.length > 0 && (
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Container</label>
            <select
              value={filters.container}
              onChange={(e) => updateFilter('container', e.target.value)}
              className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              {availableContainers.map((container) => (
                <option key={container} value={container}>{container}</option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
