import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand' | 'purple';

const styles: Record<BadgeVariant, React.CSSProperties> = {
  success: { background: '#EBF5EE', color: '#2D8653', border: '1px solid #BDE3CB' },
  warning: { background: '#FEF3C7', color: '#B45309', border: '1px solid #FCD34D' },
  danger:  { background: '#FDF1EF', color: '#C0392B', border: '1px solid #F5C6BE' },
  info:    { background: '#EBF4FB', color: '#1D6FA4', border: '1px solid #BDD7F0' },
  neutral: { background: '#F0EFED', color: '#555555', border: '1px solid #E0DDD8' },
  brand:   { background: '#FDF1EF', color: '#C0392B', border: '1px solid #F5C6BE' },
  purple:  { background: '#F3EEF8', color: '#6B4FA0', border: '1px solid #D8C9EE' },
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', children, size = 'sm' }) => (
  <span style={{
    ...styles[variant],
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: size === 'sm' ? '2px 8px' : '4px 12px',
    borderRadius: '20px',
    fontSize: size === 'sm' ? '11px' : '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  }}>
    {children}
  </span>
);
