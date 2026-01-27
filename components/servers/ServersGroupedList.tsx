'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ServerGroup, Server } from '@/types/infra';

interface ServersGroupedListProps {
  groups: ServerGroup[];
  onGroupToggle: (health: string) => void;
  onLoadMore?: (health: string) => void;
}

export default function ServersGroupedList({
  groups,
  onGroupToggle,
  onLoadMore,
}: ServersGroupedListProps) {
  const router = useRouter();

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'CRITICAL':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'DEGRADED':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'HEALTHY':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      default:
        return 'text-[var(--foreground-secondary)] dark:text-gray-400 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
    }
  };

  const getHealthBadgeColor = (health: string) => {
    switch (health) {
      case 'CRITICAL':
        return 'bg-red-600';
      case 'DEGRADED':
        return 'bg-yellow-600';
      case 'HEALTHY':
        return 'bg-green-600';
      default:
        return 'bg-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'DOWN' || status === 'UNREACHABLE') {
      return 'text-red-600 dark:text-red-400';
    }
    if (status === 'MAINTENANCE' || status === 'RESTARTING') {
      return 'text-yellow-600 dark:text-yellow-400';
    }
    return 'text-green-600 dark:text-green-400';
  };

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.health}
          className={`border rounded-lg ${getHealthColor(group.health)}`}
        >
          {/* Group Header */}
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onGroupToggle(group.health)}
          >
            <div className="flex items-center gap-3">
              <span className={`w-3 h-3 rounded-full ${getHealthBadgeColor(group.health)}`}></span>
              <span className="font-semibold text-lg">{group.health}</span>
              <span className="text-sm opacity-75">({group.count})</span>
            </div>
            <span className="text-lg">{group.expanded ? '▼' : '▶'}</span>
          </div>

          {/* Group Content */}
          {group.expanded && (
            <div className="border-t border-current/20">
              {group.servers.length === 0 ? (
                <div className="p-8 text-center text-[var(--text-secondary)]">
                  No servers in this group
                </div>
              ) : (
                <div className="divide-y divide-current/10">
                  {group.servers.map((server) => (
                    <ServerRow key={server.id} server={server} router={router} />
                  ))}
                  {group.count > group.servers.length && (
                    <div className="p-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadMore?.(group.health);
                        }}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Load More ({group.count - group.servers.length} remaining)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ServerRow({ server, router }: { server: Server; router: any }) {
  return (
    <div
      className="p-4 hover:bg-current/5 transition-colors cursor-pointer"
      onClick={() => router.push(`/infrastructure/servers/${server.id}`)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="font-semibold text-[var(--foreground)] truncate">{server.name}</h4>
            <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(server.status)}`}>
              {server.status}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">{server.osType}</span>
          </div>

          {server.issueSummary && (
            <div className="text-sm text-[var(--foreground)] mb-2">{server.issueSummary}</div>
          )}

          <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span>{server.environment}</span>
            <span>•</span>
            <span>{server.zone}</span>
            {server.downtime && (
              <>
                <span>•</span>
                <span className="text-red-600 dark:text-red-400">
                  Down for {server.downtime.duration}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] mt-2">
            {server.ownership && (
              <>
                <span>Team: {server.ownership.ownerTeam}</span>
                <span>•</span>
              </>
            )}
            <span className={`${
              server.dataFreshness.agentStatus === 'OK' ? 'text-green-600 dark:text-green-400' :
              server.dataFreshness.agentStatus === 'DELAYED' ? 'text-yellow-600 dark:text-yellow-400' :
              'text-red-600 dark:text-red-400'
            }`}>
              Agent: {server.dataFreshness.agentStatus}
              {server.dataFreshness.delayMinutes && ` (${server.dataFreshness.delayMinutes}m)`}
            </span>
          </div>

          {(server.tags.length > 0 || server.groups.length > 0) && (
            <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {server.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 bg-purple-900/30 text-purple-300 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                  {server.groups.slice(0, 2).map((group) => (
                    <span
                      key={group}
                      className="text-xs px-2 py-0.5 bg-indigo-900/30 text-indigo-300 rounded"
                    >
                      {group}
                    </span>
                  ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/infrastructure/servers/${server.id}?tab=metrics`);
            }}
            className="p-2 hover:bg-current/10 rounded transition-colors"
            title="View Metrics"
          >
            📊
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/infrastructure/servers/${server.id}?tab=logs`);
            }}
            className="p-2 hover:bg-current/10 rounded transition-colors"
            title="View Logs"
          >
            📋
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/infrastructure/servers/${server.id}`);
            }}
            className="p-2 hover:bg-current/10 rounded transition-colors"
            title="View Details"
          >
            👁️
          </button>
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status: string) {
  if (status === 'DOWN' || status === 'UNREACHABLE') {
    return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
  }
  if (status === 'MAINTENANCE' || status === 'RESTARTING') {
    return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
  }
  return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
}
