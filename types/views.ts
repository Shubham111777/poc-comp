// Saved Views & Personalization Types

export interface SavedFilter {
  id: string;
  name: string;
  filters: {
    health?: string[];
    status?: string[];
    osType?: string[];
    tags?: string[];
    groups?: string[];
    ownerTeam?: string[];
    downtimeDuration?: string;
  };
  createdAt: Date;
  isDefault?: boolean;
}

export interface PersonalView {
  userId: string;
  defaultFilters: SavedFilter['filters'];
  savedFilters: SavedFilter[];
  myCriticalServers: string[]; // Server IDs
}
