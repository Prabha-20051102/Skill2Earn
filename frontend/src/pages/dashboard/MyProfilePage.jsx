import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Save, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const MyProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    location: '',
    headline: '',
    about: '',
    skillsInput: '',
    skills: [],
    experienceYears: 1,
    experienceLevel: 'Beginner',
    expectedBudget: 500,
    budgetUnit: 'per_task',
    preferredLocation: '',
    workModes: ['On-site', 'Remote'],
    availability: 'Flexible',
    availabilityHoursPerWeek: 20,
    languagesInput: 'English',
    portfolioLinks: [],
    previousProjects: [],
    isPublic: true,
  });

  useEffect(() => {
    api
      .get('/profiles/me')
      .then(({ data }) => {
        const u = data.user || {};
        const p = data.profile || {};
        setForm({
          fullName: u.fullName || '',
          location: u.location || '',
          headline: p.headline || '',
          about: p.about || '',
          skillsInput: '',
          skills: p.skills || [],
          experienceYears: p.experienceYears || 0,
          experienceLevel: p.experienceLevel || 'Beginner',
          expectedBudget: p.expectedBudget || 500,
          budgetUnit: p.budgetUnit || 'per_task',
          preferredLocation: p.preferredLocation || u.location || '',
          workModes: p.workModes?.length ? p.workModes : ['On-site'],
          availability: p.availability || 'Flexible',
          availabilityHoursPerWeek: p.availabilityHoursPerWeek || 20,
          languagesInput: (p.languages || ['English']).join(', '),
          portfolioLinks: p.portfolioLinks || [],
          previousProjects: p.previousProjects || [],
          isPublic: p.isPublic !== false,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const addSkill = () => {
    const val = form.skillsInput.trim();
    if (!val) return;
    if (!form.skills.includes(val)) {
      setForm((f) => ({ ...f, skills: [...f.skills, val], skillsInput: '' }));
    } else {
      setForm((f) => ({ ...f, skillsInput: '' }));
    }
  };

  const toggleWorkMode = (mode) => {
    setForm((f) => {
      const exists = f.workModes.includes(mode);
      const next = exists ? f.workModes.filter((m) => m !== mode) : [...f.workModes, mode];
      return { ...f, workModes: next.length ? next : [mode] };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/profiles/me', {
        fullName: form.fullName,
        location: form.location,
        headline: form.headline,
        about: form.about,
        skills: form.skills,
        experienceYears: Number(form.experienceYears),
        experienceLevel: form.experienceLevel,
        expectedBudget: Number(form.expectedBudget),
        budgetUnit: form.budgetUnit,
        preferredLocation: form.preferredLocation,
        workModes: form.workModes,
        availability: form.availability,
        availabilityHoursPerWeek: Number(form.availabilityHoursPerWeek),
        languages: form.languagesInput.split(',').map((l) => l.trim()).filter(Boolean),
        portfolioLinks: form.portfolioLinks.filter((l) => l.title && l.url),
        previousProjects: form.previousProjects.filter((p) => p.title),
        isPublic: form.isPublic,
      });
      await refreshUser();
      toast.success('Profile updated! Your skill match scores will now reflect these skills.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="card h-96 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">My Skill Provider Profile</h1>
          <p className="text-sm text-slatetext">
            Keep your skills, availability, and location updated for accurate task matching.
          </p>
        </div>
        <Link to={`/profile/${user?._id}`} className="btn-secondary">
          <ExternalLink className="h-4 w-4" /> View Public Profile
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="card p-6 space-y-5">
          <h2 className="text-base font-bold text-navy dark:text-white">Basic & Professional Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Full Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">City / Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
              Professional Headline
            </label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
              placeholder="e.g. Graphic Designer · Restaurant Posters & Brand Identity"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">About Me</label>
            <textarea
              rows={4}
              value={form.about}
              onChange={(e) => setForm((f) => ({ ...f, about: e.target.value }))}
              placeholder="Describe your hands-on strengths, tools, and types of short-term work you excel at..."
              className="input-field"
            />
          </div>

          {/* Skills Manager */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
              Skills (Used for 35% of Match Score)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.skillsInput}
                onChange={(e) => setForm((f) => ({ ...f, skillsInput: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill (e.g. Poster Design, React, Wiring) and press Add"
                className="input-field"
              />
              <button type="button" onClick={addSkill} className="btn-secondary shrink-0">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {form.skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                >
                  {s}
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, skills: f.skills.filter((x) => x !== s) }))}
                    className="hover:text-danger"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Experience, Rates, Availability */}
        <div className="card p-6 space-y-5">
          <h2 className="text-base font-bold text-navy dark:text-white">Experience, Rates & Availability</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Experience Level
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm((f) => ({ ...f, experienceLevel: e.target.value }))}
                className="input-field"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.experienceYears}
                onChange={(e) => setForm((f) => ({ ...f, experienceYears: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Availability</label>
              <select
                value={form.availability}
                onChange={(e) => setForm((f) => ({ ...f, availability: e.target.value }))}
                className="input-field"
              >
                <option value="Flexible">Flexible</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Weekends">Weekends</option>
                <option value="Evenings">Evenings</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Expected Budget (₹)
              </label>
              <input
                type="number"
                min={50}
                value={form.expectedBudget}
                onChange={(e) => setForm((f) => ({ ...f, expectedBudget: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Preferred Work Location
              </label>
              <input
                type="text"
                value={form.preferredLocation}
                onChange={(e) => setForm((f) => ({ ...f, preferredLocation: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Languages (comma separated)
              </label>
              <input
                type="text"
                value={form.languagesInput}
                onChange={(e) => setForm((f) => ({ ...f, languagesInput: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-navy dark:text-slate-200">Preferred Work Modes</label>
            <div className="flex flex-wrap gap-2">
              {['On-site', 'Remote', 'Hybrid'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => toggleWorkMode(mode)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    form.workModes.includes(mode)
                      ? 'border-primary bg-primary text-white'
                      : 'border-slate-200 text-slatetext dark:border-slate-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Portfolio Links & Previous Projects */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy dark:text-white">Portfolio Links & Previous Projects</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, portfolioLinks: [...f.portfolioLinks, { title: '', url: '' }] }))
                }
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                + Add Link
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    previousProjects: [...f.previousProjects, { title: '', description: '', year: '2026', outcome: '' }],
                  }))
                }
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                + Add Project
              </button>
            </div>
          </div>

          {form.portfolioLinks.map((link, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-12 items-center">
              <input
                type="text"
                placeholder="Label (e.g. GitHub / Behance)"
                value={link.title}
                onChange={(e) => {
                  const next = [...form.portfolioLinks];
                  next[idx].title = e.target.value;
                  setForm((f) => ({ ...f, portfolioLinks: next }));
                }}
                className="input-field sm:col-span-4"
              />
              <input
                type="url"
                placeholder="https://..."
                value={link.url}
                onChange={(e) => {
                  const next = [...form.portfolioLinks];
                  next[idx].url = e.target.value;
                  setForm((f) => ({ ...f, portfolioLinks: next }));
                }}
                className="input-field sm:col-span-7"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    portfolioLinks: f.portfolioLinks.filter((_, i) => i !== idx),
                  }))
                }
                className="btn-secondary p-2.5 text-danger sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          {form.previousProjects.map((proj, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 p-4 space-y-2 dark:border-slate-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) => {
                    const next = [...form.previousProjects];
                    next[idx].title = e.target.value;
                    setForm((f) => ({ ...f, previousProjects: next }));
                  }}
                  className="input-field flex-1"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={proj.year}
                  onChange={(e) => {
                    const next = [...form.previousProjects];
                    next[idx].year = e.target.value;
                    setForm((f) => ({ ...f, previousProjects: next }));
                  }}
                  className="input-field w-24"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      previousProjects: f.previousProjects.filter((_, i) => i !== idx),
                    }))
                  }
                  className="btn-secondary p-2.5 text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Short description & outcome"
                value={proj.description}
                onChange={(e) => {
                  const next = [...form.previousProjects];
                  next[idx].description = e.target.value;
                  setForm((f) => ({ ...f, previousProjects: next }));
                }}
                className="input-field"
              />
            </div>
          ))}

          <label className="flex items-center gap-2 text-xs font-semibold text-navy dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm((f) => ({ ...f, isPublic: e.target.checked }))}
              className="rounded border-slate-300 text-primary"
            />
            List my skill profile publicly in Find Talent & Matching
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Profile...' : 'Save Skill Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MyProfilePage;
