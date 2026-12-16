import { ArrowUpRight } from 'lucide-react';

const SPARK_COLORS = {
  info: '#1D5CC6',
  mint: '#236B57',
  purple: '#6D4AFF',
  warning: '#E08B23',
};

export function StatCard({
  label,
  value,
  trend,
  icon,
  tone = 'info',
  sparkPoints = '2,26 16,22 28,24 42,14 54,16 66,6',
}) {
  const strokeColor = SPARK_COLORS[tone] || SPARK_COLORS.mint;

  return (
    <div className="stat-card">
      <div className="stat-card__left">
        <div className={`stat-card__icon stat-card__icon--${tone}`}>{icon}</div>
        <div>
          <div className="stat-card__label">{label}</div>
          <div className="stat-card__value">{value}</div>
          {trend && (
            <div className="stat-card__trend">
              <ArrowUpRight size={13} />
              <span>{trend}</span>
            </div>
          )}
        </div>
      </div>
      <svg className="stat-card__spark" viewBox="0 0 68 34" fill="none" aria-hidden="true">
        <polyline
          points={sparkPoints}
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
