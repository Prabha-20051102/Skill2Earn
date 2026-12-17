import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  ShieldCheck,
  Briefcase,
  Calendar,
  Users,
  Flag,
  Send,
  CheckCircle2,
  XCircle,
  Play,
  CheckSquare,
  MessageSquare,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchCard, { MatchBadge } from '../../components/common/SkillMatchCard';
import TaskCard from '../../components/common/TaskCard';
import ReportModal from '../../components/common/ReportModal';
import api, { formatINR, formatDate, formatRelativeTime } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const TaskDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isSkillProvider } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [matchedWorkers, setMatchedWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyForm, setApplyForm] = useState({ message: '', proposedBudget: '', estimatedTimeline: '' });
  const [applying, setApplying] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/tasks/${id}`);
      setData(res.data);
      setApplyForm((prev) => ({
        ...prev,
        proposedBudget: res.data.task?.budget || '',
        estimatedTimeline: res.data.task?.estimatedDuration || '',
      }));

      if (user && String(res.data.task?.provider?._id) === String(user._id)) {
        const mRes = await api.get(`/tasks/${id}/matches`);
        setMatchedWorkers(mRes.data.matches || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Task not found');
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setApplying(true);
    try {
      await api.post('/applications', {
        taskId: id,
        message: applyForm.message,
        proposedBudget: applyForm.proposedBudget,
        estimatedTimeline: applyForm.estimatedTimeline,
      });
      toast.success('Application submitted!');
      loadTask();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleRespondApplication = async (appId, decision) => {
    setActionLoading(true);
    try {
      await api.patch(`/applications/${appId}/respond`, { decision });
      toast.success(`Application ${decision.toLowerCase()}!`);
      loadTask();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to respond');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTransitionStatus = async (nextStatus) => {
    setActionLoading(true);
    try {
      await api.patch(`/tasks/${id}/status`, { status: nextStatus });
      toast.success(`Task moved to ${nextStatus}`);
      loadTask();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePublishDraft = async () => {
    setActionLoading(true);
    try {
      await api.post(`/tasks/${id}/publish`);
      toast.success('Task published to the marketplace!');
      loadTask();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot publish task');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="card h-96 animate-pulse p-8" />
        </div>
      </PublicLayout>
    );
  }

  if (!data?.task) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-navy dark:text-white">Task Not Found</h2>
          <Link to="/explore" className="btn-primary mt-4">
            Back to Explore Tasks
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const { task, match, myApplication, applications = [], similarTasks = [] } = data;
  const isProvider = user && String(task.provider._id) === String(user._id);
  const isAssignedWorker = user && task.assignedWorker && String(task.assignedWorker._id) === String(user._id);
  const isVerifiedUser = user?.verificationStatus === 'Verified';
  const canSeeApplyBox =
    user &&
    !isProvider &&
    isSkillProvider &&
    ['Open', 'Applied'].includes(task.status) &&
    !myApplication;
  const canApply = canSeeApplyBox && isVerifiedUser;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slatetext hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Explore Tasks
          </Link>
          {user && !isProvider && (
            <button
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slatetext hover:border-danger hover:text-danger dark:border-slate-700"
            >
              <Flag className="h-3.5 w-3.5" /> Report Task / Poster
            </button>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Main Left Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="card p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    {task.category}
                  </span>
                  <StatusBadge status={task.status} />
                  {task.isDemo && (
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Sample Demo Task
                    </span>
                  )}
                </div>
                <span className="text-xs text-slatetext">
                  Posted {formatRelativeTime(task.publishedAt || task.createdAt)}
                </span>
              </div>

              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                {task.title}
              </h1>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slatetext">Budget</p>
                  <p className="mt-0.5 text-lg font-extrabold text-navy dark:text-white">{formatINR(task.budget)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slatetext">Duration</p>
                  <p className="mt-0.5 text-sm font-bold text-navy dark:text-white">{task.estimatedDuration}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slatetext">Work Mode</p>
                  <p className="mt-0.5 text-sm font-bold text-navy dark:text-white">{task.workMode}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slatetext">Location</p>
                  <p className="mt-0.5 text-sm font-bold text-navy dark:text-white">{task.location}</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <h2 className="text-base font-bold text-navy dark:text-white">Task Description</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slatetext dark:text-slate-300">
                  {task.description}
                </p>
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-bold text-navy dark:text-white">Required Skills</h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(task.requiredSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary dark:bg-primary/15 dark:text-indigo-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3 border-t border-slate-100 pt-5 text-xs text-slatetext dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Experience: <strong className="text-navy dark:text-white">{task.requiredExperience}</strong>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Workers needed: <strong className="text-navy dark:text-white">{task.workersNeeded}</strong>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  Target Date: <strong className="text-navy dark:text-white">{formatDate(task.preferredCompletionDate)}</strong>
                </div>
              </div>

              {/* Workflow Controls for Provider & Assigned Worker */}
              {(isProvider || isAssignedWorker) && (
                <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/[0.04] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-primary">Workflow Actions</p>
                    <p className="text-sm text-navy dark:text-slate-200">
                      Current status: <strong>{task.status}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {isProvider && task.status === 'Draft' && (
                      <button onClick={handlePublishDraft} disabled={actionLoading} className="btn-primary">
                        Publish Task
                      </button>
                    )}
                    {isAssignedWorker && task.status === 'Assigned' && (
                      <button
                        onClick={() => handleTransitionStatus('In Progress')}
                        disabled={actionLoading}
                        className="btn-primary"
                      >
                        <Play className="h-4 w-4" /> Start Work
                      </button>
                    )}
                    {isAssignedWorker && task.status === 'In Progress' && (
                      <button
                        onClick={() => handleTransitionStatus('Awaiting Confirmation')}
                        disabled={actionLoading}
                        className="btn-accent"
                      >
                        <CheckSquare className="h-4 w-4" /> Mark Work Completed
                      </button>
                    )}
                    {isProvider && task.status === 'Awaiting Confirmation' && (
                      <button
                        onClick={() => handleTransitionStatus('Completed')}
                        disabled={actionLoading}
                        className="btn-accent"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Confirm Completion
                      </button>
                    )}
                    {isProvider && ['Draft', 'Open', 'Applied', 'Assigned'].includes(task.status) && (
                      <button
                        onClick={() => handleTransitionStatus('Cancelled')}
                        disabled={actionLoading}
                        className="btn-secondary text-danger border-rose-200 hover:bg-rose-50"
                      >
                        Cancel Task
                      </button>
                    )}
                    {(isProvider || isAssignedWorker) && task.status === 'Completed' && (
                      <Link to="/dashboard/payments" className="btn-secondary">
                        Track Payment Status
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Provider View: Applications & Match Comparison */}
            {isProvider && (
              <div className="card p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-navy dark:text-white">
                      Applicant Comparison ({applications.length})
                    </h2>
                    <p className="text-xs text-slatetext">
                      Ranked by transparent rule-based skill matching score.
                    </p>
                  </div>
                </div>

                {applications.length === 0 ? (
                  <p className="text-sm text-slatetext">No applications received yet.</p>
                ) : (
                  <div className="space-y-4">
                    {applications.map((app) => {
                      const w = app.worker || {};
                      const lm = app.liveMatch;
                      return (
                        <div
                          key={app._id}
                          className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <Avatar src={w.avatarUrl} name={w.fullName} size="md" />
                              <div>
                                <Link
                                  to={`/profile/${w._id}`}
                                  className="text-sm font-bold text-navy hover:text-primary dark:text-white"
                                >
                                  {w.fullName}
                                </Link>
                                <p className="text-xs text-slatetext">
                                  {w.location} · Rating: {w.averageRating ? `${w.averageRating.toFixed(1)}★` : 'New'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {lm && <MatchBadge score={lm.overallScore} tier={lm.tier} />}
                              <StatusBadge status={app.status} size="xs" />
                            </div>
                          </div>

                          <p className="text-sm text-navy dark:text-slate-200">{app.message}</p>

                          {lm && (
                            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slatetext dark:bg-slate-800/60 dark:text-slate-300">
                              <span className="font-bold text-navy dark:text-white">Match explanation: </span>
                              {lm.reasons.join(' · ')}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                            <span className="text-slatetext">
                              Proposed: <strong className="text-navy dark:text-white">{formatINR(app.proposedBudget)}</strong> ·{' '}
                              {app.estimatedTimeline}
                            </span>
                            <div className="flex items-center gap-2">
                              <Link
                                to={`/dashboard/messages?peer=${w._id}`}
                                className="btn-secondary py-1.5 px-3 text-xs"
                              >
                                <MessageSquare className="h-3.5 w-3.5" /> Message
                              </Link>
                              {app.status === 'Pending' && ['Open', 'Applied'].includes(task.status) && (
                                <>
                                  <button
                                    onClick={() => handleRespondApplication(app._id, 'Accepted')}
                                    disabled={actionLoading}
                                    className="btn-accent py-1.5 px-3 text-xs"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                                  </button>
                                  <button
                                    onClick={() => handleRespondApplication(app._id, 'Rejected')}
                                    disabled={actionLoading}
                                    className="btn-secondary py-1.5 px-3 text-xs text-danger border-rose-200"
                                  >
                                    <XCircle className="h-3.5 w-3.5" /> Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {matchedWorkers.length > 0 && (
                  <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy dark:text-white">
                      <Sparkles className="h-4 w-4 text-primary" /> Top Recommended Local Skill Providers
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {matchedWorkers.slice(0, 4).map((mw) => (
                        <Link
                          key={mw.user._id}
                          to={`/profile/${mw.user._id}`}
                          className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:border-primary/40 dark:border-slate-800"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar src={mw.user.avatarUrl} name={mw.user.fullName} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-navy dark:text-white">{mw.user.fullName}</p>
                              <p className="truncate text-[11px] text-slatetext">{mw.user.location}</p>
                            </div>
                          </div>
                          <MatchBadge score={mw.match.overallScore} tier={mw.match.tier} />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            {/* Provider Card */}
            <div className="card p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slatetext">Task Provider</h3>
              <div className="flex items-center gap-3">
                <Avatar src={task.provider.avatarUrl} name={task.provider.fullName} size="md" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/profile/${task.provider._id}`}
                      className="text-base font-bold text-navy hover:text-primary dark:text-white"
                    >
                      {task.provider.fullName}
                    </Link>
                    {task.provider.verificationStatus === 'Verified' && (
                      <ShieldCheck className="h-4 w-4 text-accent" />
                    )}
                  </div>
                  <p className="text-xs text-slatetext flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {task.provider.location}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
                <span className="text-slatetext">Verification</span>
                <StatusBadge status={task.provider.verificationStatus} size="xs" />
              </div>
              <div className="flex items-center justify-between text-xs text-slatetext">
                <span>Rating: {task.provider.averageRating ? `${task.provider.averageRating.toFixed(1)}★` : 'New'}</span>
                <span>{task.provider.completedTasksCount || 0} completed tasks</span>
              </div>
            </div>

            {/* Skill Match Card */}
            {match && !isProvider && <SkillMatchCard match={match} />}

            {/* Application Box */}
            {myApplication ? (
              <div className="card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-navy dark:text-white">Your Application</h3>
                  <StatusBadge status={myApplication.status} size="xs" />
                </div>
                <p className="text-xs text-slatetext dark:text-slate-300">{myApplication.message}</p>
                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="font-semibold text-navy dark:text-white">
                    Proposed: {formatINR(myApplication.proposedBudget)}
                  </span>
                  <Link
                    to={`/dashboard/messages?peer=${task.provider._id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    Message Provider
                  </Link>
                </div>
              </div>
            ) : canSeeApplyBox && !isVerifiedUser ? (
              <div className="card border-amber-200 bg-amber-50/80 p-5 space-y-3 dark:border-amber-900 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 text-pending font-bold text-sm">
                  <ShieldCheck className="h-5 w-5" />
                  Skill Provider Verification Required
                </div>
                <p className="text-xs text-slatetext dark:text-slate-300">
                  Your skill provider verification is currently <strong>{user.verificationStatus}</strong>. Submit your identity and proof of work to unlock applying for tasks on Skill2Earn.
                </p>
                <Link to="/dashboard/verification" className="btn-primary bg-pending hover:bg-amber-600 w-full">
                  Complete Verification &amp; Proof of Work
                </Link>
              </div>
            ) : canApply ? (
              <form onSubmit={handleApply} className="card p-5 space-y-4">
                <h3 className="text-base font-bold text-navy dark:text-white">Apply for This Task</h3>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
                    Why are you a great fit?
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    value={applyForm.message}
                    onChange={(e) => setApplyForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Briefly describe your relevant experience and availability..."
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
                      Proposed Budget (₹)
                    </label>
                    <input
                      type="number"
                      value={applyForm.proposedBudget}
                      onChange={(e) => setApplyForm((f) => ({ ...f, proposedBudget: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
                      Est. Timeline
                    </label>
                    <input
                      type="text"
                      value={applyForm.estimatedTimeline}
                      onChange={(e) => setApplyForm((f) => ({ ...f, estimatedTimeline: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                </div>
                <button type="submit" disabled={applying} className="btn-primary w-full">
                  <Send className="h-4 w-4" />
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            ) : !user && ['Open', 'Applied'].includes(task.status) ? (
              <div className="card p-5 text-center space-y-3">
                <h3 className="text-sm font-bold text-navy dark:text-white">Interested in this task?</h3>
                <p className="text-xs text-slatetext">
                  Sign in as a Skill Provider to view your skill match percentage and apply.
                </p>
                <Link to="/login" className="btn-primary w-full">
                  Login to Apply
                </Link>
              </div>
            ) : null}
          </div>
        </div>

        {/* Similar Tasks */}
        {similarTasks.length > 0 && (
          <div className="pt-4">
            <h2 className="text-xl font-bold text-navy dark:text-white mb-4">Similar Local Tasks</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {similarTasks.map((st) => (
                <TaskCard key={st._id} task={st} showMatch={false} />
              ))}
            </div>
          </div>
        )}
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportedUserId={task.provider?._id}
        relatedTaskId={task._id}
      />
    </PublicLayout>
  );
};

export default TaskDetailsPage;
