import React from 'react';
import { Link } from 'react-router-dom';

const BrandLogo = ({ to = '/', size = 'md', showTagline = false }) => {
  const sizes = {
    sm: 'h-8 w-8 text-base',
    md: 'h-9 w-9 text-lg',
    lg: 'h-11 w-11 text-xl',
  };

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${sizes[size]} flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white font-extrabold shadow-sm transition-transform group-hover:scale-105`}
      >
        S2
      </div>
      <div className="leading-tight">
        <span className="text-lg font-extrabold tracking-tight text-navy dark:text-white">
          Skill<span className="text-primary">2</span>Earn
        </span>
        {showTagline && (
          <p className="text-[11px] font-medium text-slatetext dark:text-slate-400">
            Turn Your Skills Into Opportunities
          </p>
        )}
      </div>
    </Link>
  );
};

export default BrandLogo;
