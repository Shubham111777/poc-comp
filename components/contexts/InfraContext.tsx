'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Zone, Environment, ServerScope } from '@/types/infra';

export type TimeRange = '15m' | '1h' | '6h' | '24h' | '7d' | '30d' | 'custom';

interface InfraContextType {
  zone: Zone;
  environment: Environment;
  serverScope: ServerScope;
  timeRange: TimeRange;
  searchQuery: string;
  setZone: (zone: Zone) => void;
  setEnvironment: (env: Environment) => void;
  setServerScope: (scope: ServerScope) => void;
  setTimeRange: (range: TimeRange) => void;
  setSearchQuery: (query: string) => void;
}

const InfraContext = createContext<InfraContextType | undefined>(undefined);

export function InfraProvider({ children }: { children: ReactNode }) {
  // Initialize with default values to avoid hydration mismatch
  // localStorage will be read in useEffect after mount
  const [zone, setZone] = useState<Zone>('ALL');
  const [environment, setEnvironment] = useState<Environment>('PROD');
  const [serverScope, setServerScope] = useState<ServerScope>('ALL_SERVERS');
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  // Only read from localStorage after component mounts (client-side only)
  useEffect(() => {
    setIsMounted(true);
    
    // Check if we're on the client side
    if (typeof window !== 'undefined') {
      const savedZone = localStorage.getItem('infra-zone') as Zone;
      const savedEnv = localStorage.getItem('infra-environment') as Environment;
      const savedScope = localStorage.getItem('infra-server-scope') as ServerScope;
      const savedTimeRange = localStorage.getItem('infra-time-range') as TimeRange;

      if (savedZone) setZone(savedZone);
      if (savedEnv) setEnvironment(savedEnv);
      if (savedScope) setServerScope(savedScope);
      if (savedTimeRange) setTimeRange(savedTimeRange);
    }
  }, []);

  // Only write to localStorage after mount to avoid hydration issues
  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      localStorage.setItem('infra-zone', zone);
    }
  }, [zone, isMounted]);

  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      localStorage.setItem('infra-environment', environment);
    }
  }, [environment, isMounted]);

  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      localStorage.setItem('infra-server-scope', serverScope);
    }
  }, [serverScope, isMounted]);

  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      localStorage.setItem('infra-time-range', timeRange);
    }
  }, [timeRange, isMounted]);

  return (
    <InfraContext.Provider
      value={{
        zone,
        environment,
        serverScope,
        timeRange,
        searchQuery,
        setZone,
        setEnvironment,
        setServerScope,
        setTimeRange,
        setSearchQuery,
      }}
    >
      {children}
    </InfraContext.Provider>
  );
}

export function useInfra() {
  const context = useContext(InfraContext);
  if (context === undefined) {
    throw new Error('useInfra must be used within an InfraProvider');
  }
  return context;
}
