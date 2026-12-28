import React from 'react';

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
type BtnSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<BtnVariant, React.CSSProperties> = {
  primary: {
    background: '#C0392B',
    color: '#FFFFFF',
    fontWeight: 600,
    border: '1px solid #C0392B',
  },
  secondary: {
    background: '#FFFFFF',
    color: '#1A1A1A',
    fontWeight: 500,
    border: '1px solid #D6D3CD',
  },
  outline: {
    background: 'transparent',
    color: '#C0392B',
    fontWeight: 600,
    border: '1px solid #C0392B',
  },
  ghost: {
    background: 'transparent',
    color: '#555555',
    fontWeight: 500,
    border: '1px solid transparent',
  },
  danger: {
    background: '#FDF1EF',
    color: '#C0392B',
    fontWeight: 600,
    border: '1px solid #F5C6BE',
  },
  success: {
    background: '#2D8653',
    color: '#fff',
    fontWeight: 600,
    border: '1px solid #2D8653',
  },
};

const sizeStyles: Record<BtnSize, React.CSSProperties> = {
  sm: { padding: '5px 12px', fontSize: '12px', borderRadius: '6px', gap: '5px' },
  md: { padding: '7px 16px', fontSize: '13px', borderRadius: '7px', gap: '6px' },
  lg: { padding: '10px 22px', fontSize: '14px', borderRadius: '8px', gap: '7px' },
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: BtnSize;
  icon?: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', size = 'md', icon, loading, children, style, ...props
}) => (
  <button
    {...props}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      cursor: props.disabled ? 'not-allowed' : 'pointer',
      opacity: props.disabled ? 0.55 : 1,
      transition: 'all 0.15s ease',
      fontFamily: 'Inter, sans-serif',
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...style,
    }}
    onMouseEnter={e => {
      if (!props.disabled) {
        if (variant === 'primary') (e.currentTarget as HTMLButtonElement).style.background = '#A93226';
        else if (variant === 'secondary') (e.currentTarget as HTMLButtonElement).style.background = '#F7F6F4';
        else if (variant === 'ghost') (e.currentTarget as HTMLButtonElement).style.background = '#F0EFED';
      }
    }}
    onMouseLeave={e => {
      if (!props.disabled) {
        (e.currentTarget as HTMLButtonElement).style.background = variantStyles[variant].background as string;
      }
    }}
  >
    {loading
      ? <span className="animate-spin" style={{ width: 13, height: 13, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block' }} />
      : icon}
    {children}
  </button>
);
