import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  change?: string;
  changePositive?: boolean;
  icon?: React.ReactNode;
  accentColor?: string;
  subtext?: string;
  onClick?: () => void;
  highlight?: boolean;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label, value, change, changePositive, icon, accentColor = '#C0392B', subtext, onClick, highlight,
}) => (
  <div
    onClick={onClick}
    style={{
      background: '#FFFFFF',
      border: highlight ? `1px solid ${accentColor}` : '1px solid #E8E6E2',
      borderRadius: '8px',
      padding: '20px',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'box-shadow 0.15s ease',
      position: 'relative',
      overflow: 'hidden',
    }}
    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 3px 10px rgba(0,0,0,0.1)'; }}
    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
  >
    {/* Accent top bar */}
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accentColor, borderRadius: '8px 8px 0 0' }} />

    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#888888', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </span>
      {icon && (
        <div style={{
          width: 32, height: 32, borderRadius: '8px',
          background: `${accentColor}14`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: accentColor,
        }}>
          {icon}
        </div>
      )}
    </div>

    <div style={{ fontSize: 28, fontWeight: 700, color: '#1A1A1A', letterSpacing: '-0.01em', marginBottom: subtext ? 2 : 0 }}>
      {value}
    </div>
    {subtext && <div style={{ fontSize: 11, color: '#AAAAAA', marginBottom: 4 }}>{subtext}</div>}

    {change && (
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: changePositive ? '#2D8653' : '#C0392B',
          background: changePositive ? '#EBF5EE' : '#FDF1EF',
          padding: '1px 6px', borderRadius: 4,
        }}>
          {changePositive ? '↑' : '↓'} {change}
        </span>
        <span style={{ fontSize: 11, color: '#AAAAAA' }}>vs last month</span>
      </div>
    )}
  </div>
);
