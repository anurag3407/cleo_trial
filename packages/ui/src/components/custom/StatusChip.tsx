import React from 'react';
import { Badge } from '../ui/badge.js';
import { Loader2 } from 'lucide-react';

export type StatusType = 'pending' | 'processing' | 'ready' | 'error' | 'active' | 'disconnected';

export function StatusChip({ status }: { status: StatusType }) {
  const map: Record<StatusType, { label: string; color: string; icon?: React.ReactNode }> = {
    pending: { label: 'Pending', color: 'bg-muted text-muted-foreground' },
    processing: { label: 'Processing', color: 'bg-dusk text-white animate-pulse', icon: <Loader2 className="w-3 h-3 animate-spin mr-1" /> },
    ready: { label: 'Ready', color: 'bg-signal text-ink' },
    active: { label: 'Active', color: 'bg-signal text-ink' },
    error: { label: 'Error', color: 'bg-destructive text-destructive-foreground' },
    disconnected: { label: 'Disconnected', color: 'bg-muted text-muted-foreground' }
  };
  
  const { label, color, icon } = map[status];
  
  return (
    <Badge className={`${color} border-none font-medium flex items-center gap-1`}>
      {icon}
      {label}
    </Badge>
  );
}
