import React from 'react';

const Avatar = ({ src, name = 'User', size = 'md', className = '' }) => {
  const dims = {
    xs: 'h-7 w-7 text-xs',
    sm: 'h-9 w-9 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
    xl: 'h-20 w-20 text-2xl',
  };

  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${dims[size]} rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims[size]} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-secondary/20 font-bold text-primary ring-1 ring-primary/15 dark:from-primary/30 dark:to-secondary/30 dark:text-indigo-200 ${className}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
