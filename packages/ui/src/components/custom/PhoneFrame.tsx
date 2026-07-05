import type { ReactNode } from 'react';

export default function PhoneFrame({ channel, time, children }: { channel: "whatsapp" | "instagram" | "website", time?: string, children: ReactNode }) {
  return (
    <div className="w-[min(320px,80vw)] aspect-[1/2] rounded-[36px] border border-white/15 bg-night-2 flex flex-col overflow-hidden relative shadow-2xl shrink-0" aria-hidden="true">
      {/* Notch / Status Bar */}
      <div className="h-7 w-full flex justify-between items-center px-6 pt-1 shrink-0">
        <div className="font-mono text-[11px] font-medium text-moon/80">{time || "03:07"}</div>
        <div className="w-[100px] h-[24px] bg-night rounded-b-xl absolute top-0 left-1/2 -translate-x-1/2"></div>
        <div className="flex gap-1 items-center opacity-80">
          <div className="w-4 h-2 border border-moon/80 rounded-[2px]" />
        </div>
      </div>
      
      {/* Header */}
      <div className="h-14 shrink-0 flex items-center px-4 border-b border-white/10">
        {channel === 'whatsapp' && (
          <div className="flex items-center gap-3 w-full">
            <div className="w-8 h-8 rounded-full bg-white/10 shrink-0" />
            <div className="flex flex-col">
              <span className="font-sans text-sm font-medium">Glow Salon</span>
              <span className="font-sans text-[11px] text-moon/60 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-signal" /> online
              </span>
            </div>
          </div>
        )}
        {channel === 'instagram' && (
          <div className="flex flex-col items-center justify-center w-full">
            <div className="font-sans text-sm font-semibold">glow.salon</div>
            <div className="font-sans text-[11px] text-moon/60">Instagram</div>
          </div>
        )}
        {channel === 'website' && (
          <div className="flex items-center justify-center w-full h-8 rounded-lg bg-white/5 mx-2">
            <span className="font-sans text-[12px] text-moon/60">glow-salon.com</span>
          </div>
        )}
      </div>

      {/* Thread area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 relative">
        {children}
      </div>
    </div>
  );
}
