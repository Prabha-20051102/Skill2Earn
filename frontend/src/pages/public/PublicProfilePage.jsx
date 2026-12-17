import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  ExternalLink,
  Clock,
  Globe,
  CheckCircle2,
  Flag,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import ReportModal from '../../components/common/ReportModal';
import api, { formatINR, formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const PublicProfilePage = () => {
  const { userId } = useParams();
  const { user: viewer } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    api
      .get(`/profiles/${userId}`)
      .then(({ data }) => setProfileData(data))
      .catch(() => setProfileData(null))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="card h-80 animate-pulse p-8" />
        </div>
      </PublicLayout>
    );
  }

  if (!profileData?.user) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-navy dark:text-white">Profile Not Found</h2>
          <Link to="/talent" className="btn-primary mt-4">
            Browse Talent
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const { user, skillProfile, reviews = [], completedTasks = [] } = profileData;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        {/* Header Card */}
        <div className="card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <Avatar src={user.avatarUrl} name={user.fullName} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-navy dark:text-white">{user.fullName}</h1>
                  {user.verificationStatus === 'Verified' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-accent dark:bg-emerald-950/60">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {user.accountType === 'skill_provider'
                        ? 'Verified Skill Provider'
                        : user.accountType === 'both'
                        ? 'Verified Provider & Worker'
                        : 'Verified Poster'}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-base font-semibold text-primary">
                  {skillProfile?.headline || 'Skill2Earn Local Member'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slatetext dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {skillProfile?.preferredLocation || user.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {user.averageRating ? `${user.averageRating.toFixed(1)} (${user.reviewCount} reviews)` : 'No reviews yet'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                    {user.completedTasksCount || 0} tasks completed
                  </span>
                </div>
              </div>
            </div>

            {viewer && String(viewer._id) !== String(user._id) && (
              <button
                onClick={() => setReportOpen(true)}
                className="btn-secondary text-xs text-slatetext hover:text-danger"
              >
                <Flag className="h-3.5 w-3.5" /> Report User
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            {skillProfile?.about && (
              <div className="card p-6">
                <h2 className="text-base font-bold text-navy dark:text-white">About</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slatetext dark:text-slate-300">
                  {skillProfile.about}
                </p>
              </div>
            )}

            {skillProfile?.skills?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-base font-bold text-navy dark:text-white">Skills</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skillProfile.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {skillProfile?.previousProjects?.length > 0 && (
              <div className="card p-6 space-y-4">
                <h2 className="text-base font-bold text-navy dark:text-white">Previous Projects</h2>
                <div className="space-y-3">
                  {skillProfile.previousProjects.map((proj, i) => (
                    <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-navy dark:text-white">{proj.title}</h3>
                        {proj.year && <span className="text-xs text-slatetext">{proj.year}</span>}
                      </div>
                      {proj.description && <p className="mt-1 text-xs text-slatetext dark:text-slate-300">{proj.description}</p>}
                      {proj.outcome && <p className="mt-1 text-xs font-semibold text-accent">{proj.outcome}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-bold text-navy dark:text-white">Ratings & Reviews ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-slatetext">No reviews yet.</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={rev.reviewer?.avatarUrl} name={rev.reviewer?.fullName} size="xs" />
                          <div>
                            <p className="text-xs font-bold text-navy dark:text-white">{rev.reviewer?.fullName}</p>
                            <p className="text-[11px] text-slatetext">{rev.task?.title}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}.0
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-slatetext dark:text-slate-300">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="card p-5 space-y-3.5 text-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slatetext">Availability & Rates</h3>
              <div className="flex justify-between">
                <span className="text-slatetext">Expected Budget</span>
                <span className="font-bold text-navy dark:text-white">
                  {formatINR(skillProfile?.expectedBudget || 500)}{' '}
                  <span className="text-xs font-normal text-slatetext">
                    ({skillProfile?.budgetUnit === 'per_hour' ? '/hr' : '/task'})
                  </span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slatetext">Experience</span>
                <span className="font-semibold text-navy dark:text-white">
                  {skillProfile?.experienceLevel || 'Beginner'} ({skillProfile?.experienceYears || 0} yrs)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slatetext">Availability</span>
                <span className="font-semibold text-accent">{skillProfile?.availability || 'Flexible'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slatetext">Work Modes</span>
                <span className="font-semibold text-navy dark:text-white">
                  {(skillProfile?.workModes || ['On-site']).join(', ')}
                </span>
              </div>
              <div className="flex justify-between items-start gap-2">
                <span className="text-slatetext inline-flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5" /> Languages
                </span>
                <span className="font-semibold text-right text-navy dark:text-white">
                  {(skillProfile?.languages || ['English']).join(', ')}
                </span>
              </div>
            </div>

            {skillProfile?.portfolioLinks?.length > 0 && (
              <div className="card p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slatetext">Portfolio Links</h3>
                {skillProfile.portfolioLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5 dark:border-slate-700"
                  >
                    {link.title}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}

            {completedTasks.length > 0 && (
              <div className="card p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slatetext">Recent Completed Work</h3>
                {completedTasks.slice(0, 4).map((t) => (
                  <div key={t._id} className="text-xs border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800">
                    <p className="font-semibold text-navy dark:text-white">{t.title}</p>
                    <p className="text-slatetext">{t.category} · {formatDate(t.completedAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportedUserId={user._id}
      />
    </PublicLayout>
  );
};

export default PublicProfilePage;
