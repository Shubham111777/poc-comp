'use client';

import { useState } from 'react';
import { HealthStatus, ServerStatus, OSType } from '@/types/infra';

interface ServersFiltersProps {
  filters: {
    health: HealthStatus[];
    status: ServerStatus[];
    osType: OSType[];
    tags: string[];
    groups: string[];
    ownerTeam?: string[];
    downtimeDuration?: string;
    timeRange: string;
  };
  onFiltersChange: (filters: ServersFiltersProps['filters']) => void;
  availableTags: string[];
  availableGroups: string[];
  availableOwnerTeams: string[];
}

export default function ServersFilters({
  filters,
  onFiltersChange,
  availableTags,
  availableGroups,
  availableOwnerTeams,
}: ServersFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const updateFilter = <K extends keyof typeof filters>(
    key: K,
    value: typeof filters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleHealth = (health: HealthStatus) => {
    const newHealth = filters.health.includes(health)
      ? filters.health.filter((h) => h !== health)
      : [...filters.health, health];
    updateFilter('health', newHealth);
  };

  const toggleStatus = (status: ServerStatus) => {
    const newStatus = filters.status.includes(status)
      ? filters.status.filter((s) => s !== status)
      : [...filters.status, status];
    updateFilter('status', newStatus);
  };

  const toggleOSType = (osType: OSType) => {
    const newOSType = filters.osType.includes(osType)
      ? filters.osType.filter((os) => os !== osType)
      : [...filters.osType, osType];
    updateFilter('osType', newOSType);
  };

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    updateFilter('tags', newTags);
  };

  const toggleGroup = (group: string) => {
    const newGroups = filters.groups.includes(group)
      ? filters.groups.filter((g) => g !== group)
      : [...filters.groups, group];
    updateFilter('groups', newGroups);
  };

  const clearAllFilters = () => {
    onFiltersChange({
      health: [],
      status: [],
      osType: [],
      tags: [],
      groups: [],
      ownerTeam: [],
      downtimeDuration: undefined,
      timeRange: '24h',
    });
  };

  const activeFilterCount =
    filters.health.length +
    filters.status.length +
    filters.osType.length +
    filters.tags.length +
    filters.groups.length +
    (filters.ownerTeam?.length || 0) +
    (filters.downtimeDuration ? 1 : 0);

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg shadow-sm">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-[var(--surface-elevated)] transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-[var(--foreground)]">Filters</h3>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearAllFilters();
              }}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Clear All
            </button>
          )}
          <span className="text-lg">{isExpanded ? '▼' : '▶'}</span>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 pt-0 border-t border-[var(--border-color)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Health Filter */}
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                Health
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['HEALTHY', 'DEGRADED', 'CRITICAL'] as HealthStatus[]).map((health) => (
                  <button
                    key={health}
                    onClick={() => toggleHealth(health)}
                    className={`px-2 py-1 rounded text-xs transition-colors ${
                      filters.health.includes(health)
                        ? health === 'CRITICAL'
                          ? 'bg-red-600 text-white'
                          : health === 'DEGRADED'
                          ? 'bg-yellow-600 text-white'
                          : 'bg-green-600 text-white'
                        : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    {health}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                Status
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['UP', 'RUNNING', 'DOWN', 'UNREACHABLE', 'MAINTENANCE', 'RESTARTING'] as ServerStatus[]).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => toggleStatus(status)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filters.status.includes(status)
                          ? status === 'DOWN' || status === 'UNREACHABLE'
                            ? 'bg-red-600 text-white'
                            : 'bg-blue-600 text-white'
                          : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* OS Type Filter */}
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                OS Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['Linux', 'Windows', 'Other'] as OSType[]).map((osType) => (
                  <button
                    key={osType}
                    onClick={() => toggleOSType(osType)}
                    className={`px-2 py-1 rounded text-xs transition-colors ${
                      filters.osType.includes(osType)
                        ? 'bg-blue-600 text-white'
                        : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    {osType}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags Filter */}
            {availableTags.length > 0 && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filters.tags.includes(tag)
                          ? 'bg-purple-600 text-white'
                          : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Groups Filter */}
            {availableGroups.length > 0 && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                  Groups
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableGroups.map((group) => (
                    <button
                      key={group}
                      onClick={() => toggleGroup(group)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filters.groups.includes(group)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Owner Team Filter */}
            {availableOwnerTeams.length > 0 && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                  Owner Team
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableOwnerTeams.map((team) => (
                    <button
                      key={team}
                      onClick={() => {
                        const newTeams = filters.ownerTeam?.includes(team)
                          ? filters.ownerTeam.filter((t) => t !== team)
                          : [...(filters.ownerTeam || []), team];
                        updateFilter('ownerTeam', newTeams);
                      }}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        filters.ownerTeam?.includes(team)
                          ? 'bg-teal-600 text-white'
                          : 'bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {team}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Downtime Duration Filter */}
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                Downtime Duration
              </label>
              <select
                value={filters.downtimeDuration || ''}
                onChange={(e) => updateFilter('downtimeDuration', e.target.value || undefined)}
                className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All</option>
                <option value="5m">Less than 5 min</option>
                <option value="15m">Less than 15 min</option>
                <option value="1h">Less than 1 hour</option>
                <option value="6h">Less than 6 hours</option>
                <option value="24h">Less than 24 hours</option>
                <option value="24h+">More than 24 hours</option>
              </select>
            </div>

            {/* Time Range Filter */}
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">
                Time Range
              </label>
              <select
                value={filters.timeRange}
                onChange={(e) => updateFilter('timeRange', e.target.value)}
                className="w-full px-2 py-1 text-xs border border-[var(--border-color)] rounded-md bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1h">Last 1 hour</option>
                <option value="6h">Last 6 hours</option>
                <option value="24h">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
