import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  unit?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  subtext?: string;
  badge?: string;
  icon?: LucideIcon;
  progressPercent?: number;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  change,
  changeType = 'positive',
  subtext,
  badge,
  icon: Icon,
  progressPercent,
}) => {
  return (
    <div className="bg-panel border border-border rounded-2xl p-5 flex flex-col justify-between hover:border-border-light transition-all shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold text-text-secondary">{title}</p>
        {Icon && (
          <div className="w-8 h-8 rounded-xl bg-panel-light border border-border flex items-center justify-center text-text-muted">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="my-3 flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white tracking-tight">{value}</span>
          {unit && <span className="text-xs font-medium text-text-muted">{unit}</span>}
        </div>

        {progressPercent !== undefined && (
          <div className="relative w-11 h-11 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-border"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-primary"
                strokeDasharray={`${progressPercent}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-primary">
              {progressPercent}%
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs pt-1">
        <div className="flex items-center gap-2">
          {change && (
            <span
              className={`font-medium ${
                changeType === 'positive'
                  ? 'text-primary'
                  : changeType === 'negative'
                  ? 'text-danger'
                  : 'text-text-muted'
              }`}
            >
              {change}
            </span>
          )}
          {subtext && <span className="text-text-muted text-[11px]">{subtext}</span>}
        </div>

        {badge && (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber/20 text-amber border border-amber/40">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};
