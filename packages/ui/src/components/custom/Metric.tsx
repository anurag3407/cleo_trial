import React from 'react';

interface MetricProps {
  label: string;
  value: string | number;
  delta?: React.ReactNode;
}

export function Metric({ label, value, delta }: MetricProps) {
  return (
    <div className="flex flex-col gap-1 p-4 border rounded-lg bg-card">
      <span className="text-sm font-sans text-muted-foreground">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-mono tabular-nums">{value}</span>
        {delta && <span className="text-sm font-sans">{delta}</span>}
      </div>
    </div>
  );
}
