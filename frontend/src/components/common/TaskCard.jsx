import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, ShieldCheck, ArrowRight, Briefcase } from 'lucide-react';
import Avatar from './Avatar';
import { MatchBadge } from './SkillMatchCard';
import { formatINR, formatRelativeTime } from '../../services/api';

const TaskCard = ({ task, showMatch = true }) => {
  const provider = task.provider || {};
  const isVerified = provider.verificationStatus === 'Verified';

  return (
    <div className="card group flex flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary dark:bg-indigo-950/60 dark:text-indigo-300">
            <Briefcase className="h-3.5 w-3.5" />
            {task.category}
          </span>
          {showMatch && task.match ? (
            <MatchBadge score={task.match.overallScore} tier={task.match.tier} />
          ) : (
            <span className="text-xs font-medium text-slatetext dark:text-slate-400">
              {formatRelativeTime(task.publishedAt || task.createdAt)}
            </span>
          )}
        </div>

        <Link to={`/tasks/${task._id}`}>
          <h3 className="mt-3 line-clamp-2 text-base font-bold text-navy transition-colors group-hover:text-primary dark:text-white">
            {task.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm text-slatetext dark:text-slate-400">
          {task.description}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {(task.requiredSkills || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slatetext dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {task.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {task.estimatedDuration} · {task.workMode}
          </span>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar src={provider.avatarUrl} name={provider.fullName} size="xs" />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-xs font-semibold text-navy dark:text-slate-200">
                  {provider.fullName || 'Task Provider'}
                </span>
                {isVerified && (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" title="Verified Task Poster" />
                )}
              </div>
              <p className="text-[11px] text-slatetext dark:text-slate-400">
                {formatRelativeTime(task.publishedAt || task.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-base font-extrabold text-navy dark:text-white">{formatINR(task.budget)}</p>
            </div>
            <Link
              to={`/tasks/${task._id}`}
              className="inline-flex items-center gap-1 rounded-xl bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white dark:bg-primary/20 dark:text-indigo-300"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
