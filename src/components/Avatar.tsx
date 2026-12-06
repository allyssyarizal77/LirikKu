import React, { useState } from 'react';
import { getInitials } from '../data/demoSeed';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  tone?: 'primary' | 'secondary' | 'tertiary' | 'neutral';
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-8 h-8 text-[12px]',
  md: 'w-9 h-9 text-[13px]',
  lg: 'w-16 h-16 text-[20px]',
};

const TONE_CLASSES = {
  primary: 'bg-primary-container/20 border-primary/40 text-primary',
  secondary: 'bg-secondary-container/30 border-secondary/30 text-secondary',
  tertiary: 'bg-tertiary-container/20 border-tertiary/30 text-tertiary',
  neutral: 'bg-surface-container-highest border-outline-variant/50 text-on-surface-variant',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  className = '',
  tone = 'primary',
}) => {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-outline-variant/50 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} rounded-full border flex items-center justify-center font-label-lg font-semibold shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};
