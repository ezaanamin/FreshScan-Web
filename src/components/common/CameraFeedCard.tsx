import React from 'react';
import { CheckoutLane } from '../../types/retail';
import { AlertCircle, ChevronRight, CheckCircle2, ShoppingBag } from 'lucide-react';

interface CameraFeedCardProps {
  lane: CheckoutLane;
  showOverlays?: boolean;
  onReviewAlert?: (lane: CheckoutLane) => void;
  onSelectLane?: (lane: CheckoutLane) => void;
}

export const CameraFeedCard: React.FC<CameraFeedCardProps> = ({
  lane,
  showOverlays = true,
  onReviewAlert,
  onSelectLane,
}) => {
  const getBadgeStyle = (status: CheckoutLane['status']) => {
    switch (status) {
      case 'alert':
        return 'bg-danger/20 text-danger border-danger/40';
      case 'scanning':
        return 'bg-accent-blue/20 text-accent-blue border-accent-blue/40';
      case 'payment':
        return 'bg-primary/20 text-primary border-primary/40';
      case 'idle':
      default:
        return 'bg-panel-light text-text-muted border-border';
    }
  };

  return (
    <div
      onClick={() => onSelectLane?.(lane)}
      className="bg-panel border border-border rounded-2xl overflow-hidden hover:border-border-light transition-all flex flex-col justify-between group cursor-pointer shadow-sm"
    >
      {/* Top Lane Bar */}
      <div className="px-4 py-2.5 bg-panel-light/60 border-b border-border/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              lane.status === 'alert'
                ? 'bg-danger animate-ping'
                : lane.status === 'idle'
                ? 'bg-text-muted'
                : 'bg-primary'
            }`}
          />
          <span className="text-xs font-bold text-white tracking-wider">{lane.name}</span>
          <span className="text-[10px] font-mono text-text-muted hidden sm:inline">
            {lane.cameraCode} · {lane.fps} FPS
          </span>
        </div>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider border ${getBadgeStyle(
            lane.status
          )}`}
        >
          {lane.statusLabel}
        </span>
      </div>

      {/* Simulated Scanner Camera Viewport */}
      <div className="relative aspect-[16/9] w-full bg-[#070B14] overflow-hidden flex items-center justify-center">
        {/* Stainless Steel Scanner Conveyor & Counter Graphic */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#111827] via-[#0B101D] to-[#070B14]">
          {/* Scanner Table Lines */}
          <div className="absolute inset-x-8 top-1/4 bottom-0 border-x border-t border-border/40 rounded-t-xl bg-[#0F172A]/40">
            {/* Glass Scanner Window */}
            <div className="absolute inset-x-12 top-6 bottom-4 border border-cyan-500/20 bg-cyan-950/10 rounded-lg flex items-center justify-center">
              <div className="w-16 h-1 bg-cyan-400/20 rounded-full blur-[1px]" />
            </div>
          </div>
        </div>

        {/* Visual Item Representational Mockups */}
        {lane.status === 'scanning' && (
          <div className="absolute inset-0 flex items-center justify-around px-12 pointer-events-none">
            {/* Apple */}
            <div className="w-16 h-16 rounded-full bg-red-600/80 border border-red-400/50 shadow-lg shadow-red-900/30 flex items-center justify-center text-xl">
              🍎
            </div>
            {/* Eggs Carton */}
            <div className="w-24 h-18 rounded-lg bg-amber-700/60 border border-amber-600/40 shadow-lg flex items-center justify-center text-xl">
              🥚
            </div>
          </div>
        )}

        {lane.status === 'alert' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Rotten Strawberries */}
            <div className="w-24 h-20 rounded-xl bg-rose-950/90 border border-red-500 shadow-xl shadow-red-950/50 flex flex-col items-center justify-center text-2xl">
              🍓
            </div>
          </div>
        )}

        {lane.status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-text-muted gap-2">
            <ShoppingBag className="w-8 h-8 opacity-40" />
            <p className="text-sm font-medium text-text-secondary">Waiting for customer</p>
          </div>
        )}

        {lane.status === 'payment' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-2">
            <div className="w-20 h-28 rounded-xl bg-slate-800 border border-slate-600/50 flex flex-col items-center justify-center shadow-2xl">
              <div className="w-12 h-8 rounded bg-primary/20 border border-primary/40 flex items-center justify-center text-primary text-xs font-bold">
                POS
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-900 mt-3 border border-slate-700 flex items-center justify-center text-xs">
                📲
              </div>
            </div>
          </div>
        )}

        {/* AI Bounding Boxes */}
        {showOverlays &&
          lane.boxes.map((box, idx) => {
            const isRed = box.color === 'red';
            return (
              <div
                key={idx}
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.width}%`,
                  height: `${box.height}%`,
                }}
                className={`absolute border-2 pointer-events-none rounded ${
                  isRed
                    ? 'border-danger bg-danger/10 shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                    : 'border-primary bg-primary/10 shadow-[0_0_12px_rgba(0,176,116,0.3)]'
                }`}
              >
                {/* Confidence Pill Tag */}
                <div
                  className={`absolute -top-6 left-0 px-2 py-0.5 rounded text-[11px] font-bold tracking-tight whitespace-nowrap shadow-md ${
                    isRed ? 'bg-danger text-white' : 'bg-primary text-slate-950'
                  }`}
                >
                  {box.label}
                </div>
              </div>
            );
          })}
      </div>

      {/* Alert Overlay Strip if alert */}
      {lane.alertMessage && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onReviewAlert?.(lane);
          }}
          className="bg-danger/15 border-t border-danger/30 px-4 py-2.5 flex items-center justify-between text-xs text-danger font-medium hover:bg-danger/20 transition-colors"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-danger" />
            <span className="font-semibold truncate">{lane.alertMessage}</span>
          </div>
          <span className="text-white hover:underline flex items-center font-bold text-[11px] shrink-0">
            Review <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      )}

      {/* Footer Info */}
      <div className="px-4 py-3 bg-panel-light/30 border-t border-border flex items-center justify-between text-xs">
        <div>
          <p className="font-semibold text-white">{lane.subtitle}</p>
          <p className="text-[11px] text-text-muted mt-0.5">{lane.activityNote}</p>
        </div>
        <span className="text-[11px] font-bold text-text-muted group-hover:text-primary transition-colors flex items-center gap-0.5">
          Details <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
};
