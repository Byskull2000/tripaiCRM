import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
  style?: React.CSSProperties;
  padding?: string;
  noPad?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children, className = '', onClick, hover, style, padding = '20px', noPad,
}) => (
  <div
    onClick={onClick}
    className={className}
    style={{
      background: '#FFFFFF',
      border: '1px solid #E8E6E2',
      borderRadius: '8px',
      padding: noPad ? 0 : padding,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
      ...style,
    }}
    onMouseEnter={e => {
      if (hover || onClick) {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 3px 10px rgba(0,0,0,0.1)';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#D6D3CD';
      }
    }}
    onMouseLeave={e => {
      if (hover || onClick) {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#E8E6E2';
      }
    }}
  >
    {children}
  </div>
);
