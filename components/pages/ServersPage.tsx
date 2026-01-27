'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useInfra } from '../contexts/InfraContext';
import { Server, ServerGroup, HealthStatus, ServerStatus, OSType } from '@/types/infra';
import ServersFilters from '../servers/ServersFilters';
import ServersGroupedList from '../servers/ServersGroupedList';

// Mock data generator - Replace with actual API calls
function generateMockServers(count: number = 500): Server[] {
  const now = new Date();
  const servers: Server[] = [];
  const healthStatuses: HealthStatus[] = ['HEALTHY', 'DEGRADED', 'CRITICAL'];
  const statuses: ServerStatus[] = ['UP', 'RUNNING', 'DOWN', 'UNREACHABLE', 'MAINTENANCE', 'RESTARTING'];
  const osTypes: OSType[] = ['Linux', 'Windows', 'Other'];
  const zones = ['DC-MUMBAI', 'DC-BANGALORE', 'DR-SITE'];
  const environments = ['PROD', 'UAT', 'DR'];
  const tags = ['web', 'db', 'cache', 'app', 'lb', 'monitoring'];
  const groups = ['production', 'staging', 'development', 'critical', 'non-critical'];

  for (let i = 1; i <= count; i++) {
    const health = i <= 4 ? 'CRITICAL' : i <= 18 ? 'DEGRADED' : 'HEALTHY';
    const status = health === 'CRITICAL' && Math.random() > 0.5 ? 'DOWN' : 
                   health === 'DEGRADED' ? (Math.random() > 0.7 ? 'UNREACHABLE' : 'RUNNING') : 
                   Math.random() > 0.9 ? 'MAINTENANCE' : 'UP';

    servers.push({
      id: `server-${i}`,
      name: `server-${String(i).padStart(3, '0')}`,
      environment: environments[Math.floor(Math.random() * environments.length)] as any,
      zone: zones[Math.floor(Math.random() * zones.length)] as any,
      health,
      status,
      osType: osTypes[Math.floor(Math.random() * osTypes.length)],
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      issueSummary: health === 'CRITICAL' 
        ? (status === 'DOWN' ? `Down for ${Math.floor(Math.random() * 60)} min` : 'CPU Saturation')
        : health === 'DEGRADED'
        ? 'High Memory Usage'
        : undefined,
      downtime: status === 'DOWN' ? {
        duration: `${Math.floor(Math.random() * 60)} min`,
        since: new Date(Date.now() - Math.random() * 3600000),
      } : undefined,
      tags: tags.slice(0, Math.floor(Math.random() * 3) + 1),
      groups: groups.slice(0, Math.floor(Math.random() * 2) + 1),
      lastUpdated: new Date(),
      ownership: {
        ownerTeam: ['Platform Team', 'Database Team', 'Application Team'][Math.floor(Math.random() * 3)],
        onCallGroup: ['platform-oncall', 'db-oncall', 'app-oncall'][Math.floor(Math.random() * 3)],
        escalationPath: ['team-lead', 'engineering-manager'],
      },
      dataFreshness: {
        agentStatus: Math.random() > 0.9 ? 'DELAYED' : Math.random() > 0.95 ? 'DISCONNECTED' : 'OK',
        lastDataReceived: new Date(now.getTime() - Math.random() * 300000),
        delayMinutes: Math.random() > 0.9 ? Math.floor(Math.random() * 10) + 1 : undefined,
      },
    });
  }

  return servers;
}

export default function ServersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { zone, environment, serverScope } = useInfra();
  
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<{
    health: HealthStatus[];
    status: ServerStatus[];
    osType: OSType[];
    tags: string[];
    groups: string[];
    ownerTeam?: string[];
    downtimeDuration?: string;
    timeRange: string;
  }>({
    health: (searchParams.get('health')?.split(',') as HealthStatus[]) || [],
    status: (searchParams.get('status')?.split(',') as ServerStatus[]) || [],
    osType: (searchParams.get('osType')?.split(',') as OSType[]) || [],
    tags: searchParams.get('tags')?.split(',') || [],
    groups: searchParams.get('groups')?.split(',') || [],
    ownerTeam: searchParams.get('ownerTeam')?.split(',') || undefined,
    downtimeDuration: searchParams.get('downtimeDuration') || undefined,
    timeRange: searchParams.get('timeRange') || '24h',
  });

  const [groupExpanded, setGroupExpanded] = useState<Record<string, boolean>>({
    CRITICAL: true,
    DEGRADED: true,
    HEALTHY: false,
  });

  // Load servers
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      const mockServers = generateMockServers(500);
      setServers(mockServers);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [zone, environment, serverScope]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.health.length > 0) params.set('health', filters.health.join(','));
    if (filters.status.length > 0) params.set('status', filters.status.join(','));
    if (filters.osType.length > 0) params.set('osType', filters.osType.join(','));
    if (filters.tags.length > 0) params.set('tags', filters.tags.join(','));
    if (filters.groups.length > 0) params.set('groups', filters.groups.join(','));
    if (filters.timeRange !== '24h') params.set('timeRange', filters.timeRange);
    
    router.replace(`/infrastructure/servers?${params.toString()}`, { scroll: false });
  }, [filters, router]);

  // Filter and group servers
  const { filteredServers, groups } = useMemo(() => {
    let filtered = [...servers];

    // Apply filters
    if (filters.health.length > 0) {
      filtered = filtered.filter((s) => filters.health.includes(s.health));
    }
    if (filters.status.length > 0) {
      filtered = filtered.filter((s) => filters.status.includes(s.status));
    }
    if (filters.osType.length > 0) {
      filtered = filtered.filter((s) => filters.osType.includes(s.osType));
    }
    if (filters.tags.length > 0) {
      filtered = filtered.filter((s) => 
        filters.tags.some((tag) => s.tags.includes(tag))
      );
    }
    if (filters.groups.length > 0) {
      filtered = filtered.filter((s) => 
        filters.groups.some((group) => s.groups.includes(group))
      );
    }
    if (filters.ownerTeam && filters.ownerTeam.length > 0) {
      filtered = filtered.filter((s) => 
        s.ownership && filters.ownerTeam!.some((team) => s.ownership!.ownerTeam === team)
      );
    }
    if (filters.downtimeDuration) {
      // Filter by downtime duration logic would go here
      // This is a simplified version
    }

    // Group by health
    const grouped: Record<string, Server[]> = {
      CRITICAL: [],
      DEGRADED: [],
      HEALTHY: [],
    };

    filtered.forEach((server) => {
      grouped[server.health].push(server);
    });

    // Sort within groups: problem first
    Object.keys(grouped).forEach((health) => {
      grouped[health].sort((a, b) => {
        // Critical issues first
        if (a.status === 'DOWN' && b.status !== 'DOWN') return -1;
        if (a.status !== 'DOWN' && b.status === 'DOWN') return 1;
        // Then by downtime
        if (a.downtime && !b.downtime) return -1;
        if (!a.downtime && b.downtime) return 1;
        return 0;
      });
    });

    const serverGroups: ServerGroup[] = (['CRITICAL', 'DEGRADED', 'HEALTHY'] as HealthStatus[]).map((health) => ({
      health,
      count: grouped[health].length,
      servers: grouped[health].slice(0, groupExpanded[health] ? 100 : 20), // Pagination
      expanded: groupExpanded[health] || false,
    }));

    return {
      filteredServers: filtered,
      groups: serverGroups,
    };
  }, [servers, filters, groupExpanded]);

  const handleGroupToggle = (health: string) => {
    setGroupExpanded((prev) => ({
      ...prev,
      [health]: !prev[health],
    }));
  };

  const handleLoadMore = (health: string) => {
    // In real implementation, this would load more servers from API
    setGroupExpanded((prev) => ({
      ...prev,
      [health]: true,
    }));
  };

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    servers.forEach((s) => s.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [servers]);

  const availableGroups = useMemo(() => {
    const groupSet = new Set<string>();
    servers.forEach((s) => s.groups.forEach((g) => groupSet.add(g)));
    return Array.from(groupSet).sort();
  }, [servers]);

  const availableOwnerTeams = useMemo(() => {
    const teamSet = new Set<string>();
    servers.forEach((s) => {
      if (s.ownership?.ownerTeam) {
        teamSet.add(s.ownership.ownerTeam);
      }
    });
    return Array.from(teamSet).sort();
  }, [servers]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[var(--text-secondary)]">Loading servers...</div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-[var(--background)]">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Servers ({environment} | {zone})
            </h1>
            <div className="text-sm text-[var(--text-secondary)]">
              Showing {filteredServers.length} of {servers.length} servers
            </div>
          </div>
          <div className="text-sm text-[var(--text-secondary)]">
            Zone: {zone} | Environment: {environment} | Scope: {serverScope.replace('_', ' ')}
          </div>
        </div>

        {/* Filters */}
        <ServersFilters
          filters={filters}
          onFiltersChange={setFilters}
          availableTags={availableTags}
          availableGroups={availableGroups}
          availableOwnerTeams={availableOwnerTeams}
        />

        {/* Servers List */}
        <ServersGroupedList
          groups={groups}
          onGroupToggle={handleGroupToggle}
          onLoadMore={handleLoadMore}
        />
      </div>
    </div>
  );
}
