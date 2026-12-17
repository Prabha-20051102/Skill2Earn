import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, Briefcase, Sparkles } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import Avatar from '../../components/common/Avatar';
import { MatchBadge } from '../../components/common/SkillMatchCard';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import api, { formatINR } from '../../services/api';

const FindTalentPage = () => {
  const [professionals, setProfessionals] = useState([]);
  const [openTasks, setOpenTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    skill: '',
    location: '',
    availability: 'All',
    experienceLevel: 'All',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks').then(({ data }) => setOpenTasks(data.tasks || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const loadTalent = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
          if (v && v !== 'All') params.set(k, v);
        });
        if (selectedTaskId) params.set('taskId', selectedTaskId);
        const { data } = await api.get(`/profiles/talent?${params.toString()}`);
        setProfessionals(data.professionals || []);
      } catch {
        setProfessionals([]);
      } finally {
        setLoading(false);
      }
    };
    loadTalent();
  }, [filters, selectedTaskId]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-navy dark:text-white">Find Local Talent</h1>
            <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
              Browse skilled local individuals or select a task below to rank candidates by weighted skill match.
            </p>
          </div>
          <div className="w-full sm:w-80">
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Match Against a Task (Optional)
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="input-field py-2"
            >
              <option value="">-- Rank by Rating --</option>
              {openTasks.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title} ({t.location})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card mt-6 p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, headline, or skill..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="input-field pl-10"
            />
          </div>
          <input
            type="text"
            placeholder="Location (e.g. Hubli)"
            value={filters.location}
            onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
            className="input-field"
          />
          <select
            value={filters.availability}
            onChange={(e) => setFilters((f) => ({ ...f, availability: e.target.value }))}
            className="input-field"
          >
            <option value="All">Any Availability</option>
            <option value="Flexible">Flexible</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Weekends">Weekends</option>
            <option value="Evenings">Evenings</option>
          </select>
          <select
            value={filters.experienceLevel}
            onChange={(e) => setFilters((f) => ({ ...f, experienceLevel: e.target.value }))}
            className="input-field"
          >
            <option value="All">All Experience</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : professionals.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No matching professionals found"
              description="Try adjusting your location, availability, or search keywords."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {professionals.map((pro) => {
                const u = pro.user || {};
                return (
                  <div key={pro._id} className="card flex flex-col justify-between p-5 hover:shadow-card-hover transition-all">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Avatar src={u.avatarUrl} name={u.fullName} size="lg" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-base font-bold text-navy dark:text-white">{u.fullName}</h3>
                              {u.verificationStatus === 'Verified' && (
                                <span
                                  title="Verified Skill Provider"
                                  className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                >
                                  Verified
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slatetext flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {pro.preferredLocation || u.location}
                            </p>
                          </div>
                        </div>
                        {pro.match ? (
                          <MatchBadge score={pro.match.overallScore} tier={pro.match.tier} />
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {u.averageRating ? u.averageRating.toFixed(1) : 'New'}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-sm font-semibold text-primary">{pro.headline || 'Skilled Provider'}</p>
                      <p className="mt-1.5 line-clamp-2 text-xs text-slatetext dark:text-slate-400">{pro.about}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(pro.skills || []).slice(0, 5).map((s) => (
                          <span
                            key={s}
                            className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      {pro.match && (
                        <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slatetext dark:bg-slate-800/60 dark:text-slate-300">
                          <span className="font-bold text-navy dark:text-white">Why matched: </span>
                          {pro.match.reasons.slice(0, 3).join(' · ')}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                      <div>
                        <span className="text-slatetext">From </span>
                        <span className="font-bold text-navy dark:text-white">{formatINR(pro.expectedBudget)}</span>
                        <span className="text-slatetext"> · {pro.availability}</span>
                      </div>
                      <Link to={`/profile/${u._id}`} className="btn-secondary py-1.5 px-3 text-xs">
                        View Profile
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
};

export default FindTalentPage;
