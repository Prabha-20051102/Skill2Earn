import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Send, Save, ShieldAlert, MapPin, Clock, Briefcase, Eye } from 'lucide-react';
import api, { formatINR } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  'Technology & IT',
  'Graphic Design',
  'Photography & Video',
  'Home Services',
  'Education & Tutoring',
  'Writing & Translation',
  'Delivery & Assistance',
  'Digital Marketing',
];

const PostTaskPage = () => {
  const { user, isVerifiedProvider } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Graphic Design',
    requiredSkills: '',
    location: user?.location || '',
    workMode: 'On-site',
    budget: 500,
    estimatedDuration: '2 hours',
    durationCategory: 'Under 2 hours',
    preferredCompletionDate: '',
    requiredExperience: 'Any',
    workersNeeded: 1,
  });
  const [submitting, setSubmitting] = useState(false);
  const [verificationBlockMsg, setVerificationBlockMsg] = useState('');

  const skillsPreview = form.requiredSkills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const submitTask = async (publishImmediately) => {
    setVerificationBlockMsg('');
    if (!form.title.trim() || form.title.trim().length < 5) {
      return toast.warning('Task title must be at least 5 characters.');
    }
    if (!form.description.trim() || form.description.trim().length < 15) {
      return toast.warning('Description must be at least 15 characters.');
    }
    if (!skillsPreview.length) {
      return toast.warning('Enter at least one required skill (comma separated).');
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/tasks', {
        ...form,
        requiredSkills: skillsPreview,
        publishImmediately,
      });
      toast.success(data.message);
      navigate(`/tasks/${data.task._id}`);
    } catch (err) {
      const resData = err.response?.data;
      if (resData?.code === 'VERIFICATION_REQUIRED') {
        setVerificationBlockMsg(resData.message);
        toast.warning(resData.message, 'Verification Required');
      } else {
        toast.error(resData?.message || 'Failed to save task.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Post a New Local Task</h1>
        <p className="text-sm text-slatetext">
          Create a clear task brief with live preview. Unverified users can save drafts; verified posters can publish live.
        </p>
      </div>

      {/* Verification Warning Banner */}
      {(!isVerifiedProvider || verificationBlockMsg) && (
        <div className="card border-amber-200 bg-amber-50/90 p-5 flex flex-wrap items-center justify-between gap-4 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 shrink-0 text-pending mt-0.5" />
            <div>
              <p className="text-sm font-bold text-navy dark:text-white">
                {verificationBlockMsg ||
                  'Your account verification is pending. Complete verification to publish your task on Skill2Earn.'}
              </p>
              <p className="text-xs text-slatetext dark:text-slate-300 mt-0.5">
                Current verification status: <strong>{user?.verificationStatus}</strong>. You can still save your task as a Draft.
              </p>
            </div>
          </div>
          <Link to="/dashboard/verification" className="btn-primary bg-pending hover:bg-amber-600">
            Complete Verification
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Form */}
        <div className="card p-6 lg:col-span-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Task Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Design a restaurant poster"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Description *</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe deliverables, tools/preferences, and any timing details..."
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="input-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Required Skills (comma separated) *
              </label>
              <input
                type="text"
                value={form.requiredSkills}
                onChange={(e) => setForm((f) => ({ ...f, requiredSkills: e.target.value }))}
                placeholder="Poster Design, Canva, Graphic Design"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Location *</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Hubli, Karnataka"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => setForm((f) => ({ ...f, workMode: e.target.value }))}
                className="input-field"
              >
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Budget (INR ₹) *</label>
              <input
                type="number"
                min={50}
                value={form.budget}
                onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Estimated Duration *
              </label>
              <input
                type="text"
                value={form.estimatedDuration}
                onChange={(e) => setForm((f) => ({ ...f, estimatedDuration: e.target.value }))}
                placeholder="e.g. 2 hours"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Duration Bucket
              </label>
              <select
                value={form.durationCategory}
                onChange={(e) => setForm((f) => ({ ...f, durationCategory: e.target.value }))}
                className="input-field"
              >
                <option value="Under 2 hours">Under 2 hours</option>
                <option value="Half day">Half day</option>
                <option value="1-2 days">1-2 days</option>
                <option value="3-7 days">3-7 days</option>
                <option value="1+ week">1+ week</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Completion Date
              </label>
              <input
                type="date"
                value={form.preferredCompletionDate}
                onChange={(e) => setForm((f) => ({ ...f, preferredCompletionDate: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Required Experience
              </label>
              <select
                value={form.requiredExperience}
                onChange={(e) => setForm((f) => ({ ...f, requiredExperience: e.target.value }))}
                className="input-field"
              >
                <option value="Any">Any</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Number of Workers
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.workersNeeded}
                onChange={(e) => setForm((f) => ({ ...f, workersNeeded: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitTask(false)}
              className="btn-secondary"
            >
              <Save className="h-4 w-4" /> Save as Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitTask(true)}
              className="btn-primary"
            >
              <Send className="h-4 w-4" /> Publish Task
            </button>
          </div>
        </div>

        {/* Live Task Preview */}
        <div className="card p-6 lg:col-span-5 sticky top-24 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Eye className="h-4 w-4" /> Live Task Preview
            </span>
            <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              {form.category}
            </span>
          </div>

          <h3 className="text-lg font-bold text-navy dark:text-white">
            {form.title || 'Your Task Title Will Appear Here'}
          </h3>
          <p className="text-sm text-slatetext dark:text-slate-300">
            {form.description || 'Write a clear task description so local skill providers understand your expectations.'}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {(skillsPreview.length ? skillsPreview : ['Skill 1', 'Skill 2']).map((s, i) => (
              <span
                key={i}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-xs dark:bg-slate-800/60">
            <div className="flex justify-between">
              <span className="text-slatetext inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Location</span>
              <span className="font-semibold text-navy dark:text-white">{form.location || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slatetext inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Duration</span>
              <span className="font-semibold text-navy dark:text-white">{form.estimatedDuration} ({form.workMode})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slatetext inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> Experience</span>
              <span className="font-semibold text-navy dark:text-white">{form.requiredExperience} · {form.workersNeeded} worker(s)</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
              <span className="font-semibold text-navy dark:text-white">Budget</span>
              <span className="text-base font-extrabold text-primary">{formatINR(form.budget)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostTaskPage;
