import React from 'react';
import { Sparkles, Check, AlertCircle } from 'lucide-react';

export const MatchBadge = ({ score = 0, tier }) => {
  const resolvedTier = tier || (score >= 80 ? 'strong' : score >= 60 ? 'moderate' : 'low');
  const styles = {
    strong: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    moderate: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    low: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${styles[resolvedTier]}`}>
      <Sparkles className="h-3 w-3" />
      {score}% Match
    </span>
  );
};

const SkillMatchCard = ({ match, title = 'Transparent Skill Match Breakdown' }) => {
  if (!match) return null;

  const tierColors = {
    strong: 'text-emerald-600 bg-emerald-500',
    moderate: 'text-amber-600 bg-amber-500',
    low: 'text-slate-500 bg-slate-400',
  };

  const barColor =
    match.tier === 'strong' ? 'bg-accent' : match.tier === 'moderate' ? 'bg-pending' : 'bg-slate-400';

  const factorList = match.factors ? Object.values(match.factors) : [];

  return (
    <div className="card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-navy dark:text-white">{title}</h4>
          <p className="text-xs text-slatetext dark:text-slate-400">
            Rule-based weighted scoring (Skills 35% · Location 25% · Availability 20% · Experience 10% · Rating 10%)
          </p>
        </div>
        <MatchBadge score={match.overallScore} tier={match.tier} />
      </div>

      <div className="space-y-3">
        {factorList.map((f) => (
          <div key={f.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-navy dark:text-slate-200">
                {f.label} <span className="text-slatetext font-normal">({f.weightPercent}% weight)</span>
              </span>
              <span className="font-bold text-navy dark:text-white">
                {f.score}/100 <span className="text-slatetext font-normal">({f.weightedPoints} pts)</span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(4, f.score))}%` }}
              />
            </div>
            <p className="text-[11px] text-slatetext dark:text-slate-400">{f.note}</p>
          </div>
        ))}
      </div>

      {(match.matchingSkills?.length > 0 || match.missingSkills?.length > 0) && (
        <div className="border-t border-slate-100 pt-3 dark:border-slate-800 flex flex-wrap gap-1.5">
          {match.matchingSkills?.map((s) => (
            <span
              key={`m-${s}`}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <Check className="h-3 w-3" /> {s}
            </span>
          ))}
          {match.missingSkills?.map((s) => (
            <span
              key={`x-${s}`}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
            >
              <AlertCircle className="h-3 w-3" /> Missing: {s}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillMatchCard;
