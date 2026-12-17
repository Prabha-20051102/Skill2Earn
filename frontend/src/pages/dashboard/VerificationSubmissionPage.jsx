import React, { useEffect, useState } from 'react';
import { ShieldCheck, Upload, AlertCircle, Lock, Plus, Trash2, FileText, Briefcase } from 'lucide-react';
import api, { formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';

const VerificationSubmissionPage = () => {
  const { user, isSkillProvider, isTaskProvider, refreshUser } = useAuth();
  const toast = useToast();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    docType: 'Government ID (Aadhaar / PAN / Voter ID)',
    introduction: '',
    workSummary: '',
  });
  const [portfolioUrls, setPortfolioUrls] = useState([{ title: '', url: '' }]);
  const [photoFile, setPhotoFile] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [proofFiles, setProofFiles] = useState([]);
  const [previewBlobUrl, setPreviewBlobUrl] = useState('');

  const loadVerification = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/verifications/me');
      setRecord(data.verification);
      if (data.verification) {
        setForm((prev) => ({
          ...prev,
          ...(data.verification.submittedInfo || {}),
          docType: data.verification.documentRef?.docType || prev.docType,
          workSummary: data.verification.proofOfWork?.workSummary || '',
        }));
        if (data.verification.proofOfWork?.portfolioUrls?.length) {
          setPortfolioUrls(data.verification.proofOfWork.portfolioUrls);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVerification();
  }, []);

  const handlePreviewFile = async (fileType, fileIndex) => {
    if (!record?._id) return;
    try {
      const endpoint =
        fileType === 'proof'
          ? `/verifications/file/${record._id}/proof/${fileIndex}`
          : `/verifications/file/${record._id}/${fileType}`;
      const res = await api.get(endpoint, { responseType: 'blob' });
      setPreviewBlobUrl(URL.createObjectURL(res.data));
    } catch {
      toast.info('Sample demo placeholder file cannot be previewed; newly uploaded files preview here.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!record && !docFile) {
      return toast.warning('Please attach an identity verification document (JPG, PNG, or PDF).');
    }

    const validLinks = portfolioUrls.filter((l) => l.title.trim() && l.url.trim());
    const existingProofCount = record?.proofOfWork?.files?.length || 0;

    if (isSkillProvider) {
      if (!form.workSummary.trim()) {
        return toast.warning('Please describe your past work experience in the Proof of Work summary.');
      }
      if (proofFiles.length === 0 && existingProofCount === 0 && validLinks.length === 0) {
        return toast.warning(
          'Please upload at least one Proof of Work file (photo, screenshot, certificate, or PDF) or add a sample work link.'
        );
      }
    }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('portfolioUrls', JSON.stringify(validLinks));
    if (photoFile) fd.append('profilePhoto', photoFile);
    if (docFile) fd.append('verificationDocument', docFile);
    for (const file of proofFiles) {
      fd.append('proofOfWorkFiles', file);
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/verifications/submit', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setProofFiles([]);
      await refreshUser();
      loadVerification();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="card h-72 animate-pulse" />;

  const titleText =
    isSkillProvider && isTaskProvider
      ? 'Account Verification & Proof of Work'
      : isSkillProvider
      ? 'Skill Provider Verification & Proof of Work'
      : 'Task Poster Verification';

  const subtitleText =
    isSkillProvider && isTaskProvider
      ? 'Verify your identity and submit proof of your skills so you can both publish tasks and apply for work.'
      : isSkillProvider
      ? 'Verify your identity and upload proof of previous work (photos, certificates, or links) before applying for local tasks.'
      : 'Verify your identity so workers know tasks on Skill2Earn come from genuine local posters.';

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">{titleText}</h1>
          <p className="text-sm text-slatetext">{subtitleText}</p>
        </div>
        <StatusBadge status={user?.verificationStatus || 'Pending'} />
      </div>

      {record?.rejectionReason && (
        <div className="card border-rose-200 bg-rose-50/80 p-4 flex items-start gap-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-danger mt-0.5" />
          <div>
            <p className="font-bold">Verification Issue / Rejection Reason</p>
            <p className="text-xs mt-0.5">{record.rejectionReason}</p>
          </div>
        </div>
      )}

      {record?.additionalInfoRequested && (
        <div className="card border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-pending mt-0.5" />
          <div>
            <p className="font-bold">Admin Requested Additional Information</p>
            <p className="text-xs mt-0.5">{record.additionalInfoRequested}</p>
          </div>
        </div>
      )}

      {user?.verificationStatus === 'Verified' && (
        <div className="card border-emerald-200 bg-emerald-50/80 p-5 flex items-center gap-3 dark:border-emerald-900 dark:bg-emerald-950/30">
          <ShieldCheck className="h-7 w-7 text-accent shrink-0" />
          <div>
            <p className="text-sm font-bold text-navy dark:text-white">Your Account Is Verified!</p>
            <p className="text-xs text-slatetext dark:text-slate-300">
              Verified on {formatDate(record?.reviewedAt)}.{' '}
              {isSkillProvider && isTaskProvider
                ? 'You can publish tasks and apply for work across Skill2Earn.'
                : isSkillProvider
                ? 'Your Verified Skill Provider badge is active and you can apply for local tasks.'
                : 'You can publish tasks directly to the Skill2Earn marketplace.'}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identity Section */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slatetext">
            <Lock className="h-4 w-4 text-primary" />
            Uploaded identity documents & proof files are stored privately and never exposed through public APIs.
          </div>

          <h2 className="text-base font-bold text-navy dark:text-white">1. Identity & Contact Details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Registered Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
              Short Introduction *
            </label>
            <textarea
              rows={3}
              required
              value={form.introduction}
              onChange={(e) => setForm((f) => ({ ...f, introduction: e.target.value }))}
              placeholder={
                isSkillProvider
                  ? 'Introduce your skills, background, and the services you offer locally...'
                  : 'Tell our verification team about yourself or your business and the tasks you plan to post...'
              }
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Profile Photograph (JPG/PNG/WebP, max 5MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="input-field text-xs"
              />
              {record?.profilePhoto?.originalName && (
                <p className="mt-1 text-[11px] text-slatetext">Current: {record.profilePhoto.originalName}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Identity Verification Document (JPG/PNG/PDF, max 5MB) *
              </label>
              <select
                value={form.docType}
                onChange={(e) => setForm((f) => ({ ...f, docType: e.target.value }))}
                className="input-field mb-2"
              >
                <option>Government ID (Aadhaar / PAN / Voter ID)</option>
                <option>College / Institutional ID</option>
                <option>Local Business Registration</option>
              </select>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="input-field text-xs"
              />
              {record?.documentRef?.originalName && (
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slatetext">
                  <span>Current: {record.documentRef.originalName}</span>
                  {record.documentRef.hasFile && (
                    <button
                      type="button"
                      onClick={() => handlePreviewFile('document')}
                      className="font-semibold text-primary hover:underline"
                    >
                      Preview
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Proof of Work Section for Skill Providers & Both */}
        {isSkillProvider && (
          <div className="card p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <div>
                <h2 className="text-base font-bold text-navy dark:text-white">
                  2. Proof of Work & Skill Credentials *
                </h2>
                <p className="text-xs text-slatetext">
                  Submit past work screenshots, before/after photos, certificates, PDFs, or sample links so admins can verify your skills.
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Proof of Work Summary (Describe 1–3 completed works or projects) *
              </label>
              <textarea
                rows={3}
                required
                value={form.workSummary}
                onChange={(e) => setForm((f) => ({ ...f, workSummary: e.target.value }))}
                placeholder="e.g. Designed 15+ cafe posters and menus in Hubli; completed wiring installations for 10 homes; built 3 React landing pages..."
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Upload Proof of Work Files (Up to 5 files: JPG, PNG, WebP, PDF · max 5MB each)
              </label>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setProofFiles(Array.from(e.target.files || []).slice(0, 5))}
                className="input-field text-xs"
              />
              {proofFiles.length > 0 && (
                <p className="mt-1.5 text-xs font-semibold text-primary">
                  Selected {proofFiles.length} new file(s): {proofFiles.map((f) => f.name).join(', ')}
                </p>
              )}

              {record?.proofOfWork?.files?.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase text-slatetext">Previously Submitted Proof Files</p>
                  {record.proofOfWork.files.map((pf) => (
                    <div
                      key={pf.index}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-navy dark:text-white">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        {pf.originalName}
                      </span>
                      {pf.hasFile && (
                        <button
                          type="button"
                          onClick={() => handlePreviewFile('proof', pf.index)}
                          className="font-semibold text-primary hover:underline"
                        >
                          Preview
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-navy dark:text-slate-200">
                  Sample Work / Portfolio Links (Optional if files uploaded)
                </label>
                <button
                  type="button"
                  onClick={() => setPortfolioUrls((p) => [...p, { title: '', url: '' }])}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Link
                </button>
              </div>
              {portfolioUrls.map((item, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12 items-center">
                  <input
                    type="text"
                    placeholder="Work Title (e.g. Restaurant Poster Sample)"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...portfolioUrls];
                      next[idx].title = e.target.value;
                      setPortfolioUrls(next);
                    }}
                    className="input-field sm:col-span-5"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={item.url}
                    onChange={(e) => {
                      const next = [...portfolioUrls];
                      next[idx].url = e.target.value;
                      setPortfolioUrls(next);
                    }}
                    className="input-field sm:col-span-6"
                  />
                  <button
                    type="button"
                    onClick={() => setPortfolioUrls((p) => p.filter((_, i) => i !== idx))}
                    className="btn-secondary p-2.5 text-danger sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {previewBlobUrl && (
          <div className="card p-4">
            <p className="mb-2 text-xs font-bold text-primary">Secure File Preview</p>
            <iframe src={previewBlobUrl} title="Proof Preview" className="h-64 w-full rounded-xl bg-white" />
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || user?.verificationStatus === 'Suspended'}
            className="btn-primary px-6 py-3"
          >
            <Upload className="h-4 w-4" />
            {submitting
              ? 'Submitting...'
              : record
              ? 'Update & Resubmit Verification'
              : 'Submit for Verification'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VerificationSubmissionPage;
