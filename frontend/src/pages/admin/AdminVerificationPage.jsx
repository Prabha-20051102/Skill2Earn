import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  FileWarning,
  Ban,
  RotateCcw,
  X,
  FileText,
  ExternalLink,
} from 'lucide-react';
import api, { formatDate, formatRelativeTime } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';

const AdminVerificationPage = () => {
  const toast = useToast();
  const [summary, setSummary] = useState({});
  const [verifications, setVerifications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [reasonInput, setReasonInput] = useState('');
  const [remarksInput, setRemarksInput] = useState('');
  const [acting, setActing] = useState(false);
  const [previewBlobUrl, setPreviewBlobUrl] = useState('');

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (roleFilter !== 'All') params.set('accountType', roleFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/verifications/admin/list?${params.toString()}`);
      setSummary(data.summary || {});
      setVerifications(data.verifications || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, roleFilter, search]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const openDetails = async (id) => {
    setSelectedId(id);
    setReasonInput('');
    setRemarksInput('');
    setPreviewBlobUrl('');
    try {
      const { data } = await api.get(`/verifications/admin/${id}`);
      setDetails(data);
    } catch {
      toast.error('Could not load verification details.');
    }
  };

  const viewSecureFile = async (verificationId, fileType, fileIndex) => {
    try {
      const urlPath =
        fileType === 'proof'
          ? `/verifications/file/${verificationId}/proof/${fileIndex}`
          : `/verifications/file/${verificationId}/${fileType}`;
      const res = await api.get(urlPath, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      setPreviewBlobUrl(url);
    } catch (err) {
      toast.info('No binary file uploaded for this sample demo record (file preview works on uploaded verification files).');
    }
  };

  const takeAction = async (action) => {
    if (['reject', 'suspend', 'revoke'].includes(action) && !reasonInput.trim()) {
      return toast.warning('A rejection/suspension/revocation reason is required.');
    }
    if (action === 'request_info' && !reasonInput.trim() && !remarksInput.trim()) {
      return toast.warning('Please specify what additional information is requested.');
    }

    setActing(true);
    try {
      const { data } = await api.patch(`/verifications/admin/${selectedId}/action`, {
        action,
        reason: reasonInput,
        remarks: remarksInput,
      });
      toast.success(data.message);
      await loadList();
      await openDetails(selectedId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification action failed');
    } finally {
      setActing(false);
    }
  };

  const summaryCards = [
    { label: 'Total Requests', value: summary.total || 0, status: 'All' },
    { label: 'Pending', value: summary.pending || 0, status: 'Pending' },
    { label: 'Under Review', value: summary.underReview || 0, status: 'Under Review' },
    { label: 'Approved (Verified)', value: summary.approved || 0, status: 'Verified' },
    { label: 'Rejected', value: summary.rejected || 0, status: 'Rejected' },
    { label: 'Suspended', value: summary.suspended || 0, status: 'Suspended' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Poster & Skill Provider Verification</h1>
        <p className="text-sm text-slatetext">
          Verify identity documents and skill provider Proof of Work before granting publishing or task application access.
        </p>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {summaryCards.map((c) => (
          <button
            key={c.label}
            onClick={() => setStatusFilter(c.status)}
            className={`card p-4 text-left transition-all ${
              statusFilter === c.status ? 'ring-2 ring-primary border-primary' : 'hover:border-slate-300'
            }`}
          >
            <p className="text-[11px] font-semibold text-slatetext">{c.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-navy dark:text-white">{c.value}</p>
          </button>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by user ID, name, email, phone, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field w-44">
          <option value="All">All Account Types</option>
          <option value="task_provider">Task Provider</option>
          <option value="skill_provider">Skill Provider</option>
          <option value="both">Both</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-44">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3.5 font-bold">User</th>
                <th className="px-5 py-3.5 font-bold">Email & Phone</th>
                <th className="px-5 py-3.5 font-bold">Location</th>
                <th className="px-5 py-3.5 font-bold">Registered</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slatetext">Loading verification requests...</td>
                </tr>
              ) : verifications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slatetext">No verification requests match filters.</td>
                </tr>
              ) : (
                verifications.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={v.user?.avatarUrl} name={v.submittedInfo?.fullName} size="sm" />
                        <div>
                          <p className="font-bold text-navy dark:text-white">{v.submittedInfo?.fullName}</p>
                          <p className="text-[11px] capitalize text-primary font-semibold">
                            {(v.user?.accountType || v.accountTypeAtSubmission || 'task_provider').replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-medium text-navy dark:text-slate-200">{v.submittedInfo?.email}</p>
                      <p className="text-slatetext">{v.submittedInfo?.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-navy dark:text-slate-200">{v.submittedInfo?.location}</td>
                    <td className="px-5 py-4 text-xs text-slatetext">
                      {formatDate(v.user?.createdAt || v.submittedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={v.status} size="xs" />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => openDetails(v._id)} className="btn-primary py-1.5 px-3 text-xs">
                        <Eye className="h-3.5 w-3.5" /> View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Review Modal */}
      {selectedId && details?.verification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="card max-h-[90vh] w-full max-w-3xl overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Avatar
                  src={details.verification.user?.avatarUrl}
                  name={details.verification.submittedInfo?.fullName}
                  size="lg"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold text-navy dark:text-white">
                      {details.verification.submittedInfo?.fullName}
                    </h2>
                    <StatusBadge status={details.verification.status} size="xs" />
                  </div>
                  <p className="text-xs text-slatetext">
                    {details.verification.submittedInfo?.email} · {details.verification.submittedInfo?.phone} ·{' '}
                    {details.verification.submittedInfo?.location}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedId(null);
                  setDetails(null);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 space-y-1.5">
                <p className="font-bold uppercase text-slatetext">Poster Introduction</p>
                <p className="text-sm text-navy dark:text-slate-200">
                  {details.verification.submittedInfo?.introduction}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 space-y-2">
                <p className="font-bold uppercase text-slatetext">Submitted Documents (Confidential)</p>
                <p className="text-navy dark:text-slate-200">
                  Type: <strong>{details.verification.documentRef?.docType || 'ID Document'}</strong>
                </p>
                <p className="text-slatetext">{details.verification.documentRef?.originalName}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => viewSecureFile(details.verification._id, 'document')}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5" /> Review Document
                  </button>
                  {details.verification.profilePhoto?.hasFile && (
                    <button
                      type="button"
                      onClick={() => viewSecureFile(details.verification._id, 'photo')}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      Review Photo
                    </button>
                  )}
                  <Link
                    to={`/profile/${details.verification.user?._id}`}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    View Profile <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>

            {details.verification.proofOfWork &&
              (details.verification.proofOfWork.workSummary ||
                details.verification.proofOfWork.portfolioUrls?.length > 0 ||
                details.verification.proofOfWork.files?.length > 0) && (
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-3 text-xs dark:border-indigo-900/50 dark:bg-indigo-950/20">
                  <p className="font-bold uppercase text-primary">Submitted Proof of Work</p>
                  {details.verification.proofOfWork.workSummary && (
                    <p className="text-sm text-navy dark:text-slate-200">
                      {details.verification.proofOfWork.workSummary}
                    </p>
                  )}
                  {details.verification.proofOfWork.portfolioUrls?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {details.verification.proofOfWork.portfolioUrls.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-primary border border-indigo-200 hover:bg-primary/5 dark:bg-slate-900 dark:border-indigo-800"
                        >
                          {link.title} <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}
                  {details.verification.proofOfWork.files?.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="font-semibold text-slatetext">Uploaded Proof Files:</p>
                      <div className="flex flex-wrap gap-2">
                        {details.verification.proofOfWork.files.map((pf) => (
                          <button
                            key={pf.index}
                            type="button"
                            onClick={() => viewSecureFile(details.verification._id, 'proof', pf.index)}
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            <FileText className="h-3.5 w-3.5 text-primary" /> {pf.originalName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

            {previewBlobUrl && (
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <p className="mb-2 text-xs font-bold text-primary">Secure Document Preview</p>
                <iframe src={previewBlobUrl} title="Document Preview" className="h-64 w-full rounded-lg bg-white" />
              </div>
            )}

            {/* Admin Decision Controls */}
            <div className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-slate-800">
              <h3 className="text-sm font-bold text-navy dark:text-white">Administrative Decision</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
                    Reason (Required for Reject / Suspend / Revoke / Request Info)
                  </label>
                  <input
                    type="text"
                    value={reasonInput}
                    onChange={(e) => setReasonInput(e.target.value)}
                    placeholder="e.g. Blurry ID document, please upload clear scan"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
                    Internal Admin Remarks (Optional)
                  </label>
                  <input
                    type="text"
                    value={remarksInput}
                    onChange={(e) => setRemarksInput(e.target.value)}
                    placeholder="Notes for audit trail..."
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  disabled={acting}
                  onClick={() => takeAction('under_review')}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  Mark Under Review
                </button>
                <button
                  disabled={acting}
                  onClick={() => takeAction('approve')}
                  className="btn-accent py-2 px-3 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve Verification
                </button>
                <button
                  disabled={acting}
                  onClick={() => takeAction('request_info')}
                  className="btn-secondary py-2 px-3 text-xs text-pending border-amber-200"
                >
                  <FileWarning className="h-3.5 w-3.5" /> Request Additional Info
                </button>
                <button
                  disabled={acting}
                  onClick={() => takeAction('reject')}
                  className="btn-secondary py-2 px-3 text-xs text-danger border-rose-200"
                >
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
                {details.verification.status === 'Verified' && (
                  <button
                    disabled={acting}
                    onClick={() => takeAction('revoke')}
                    className="btn-secondary py-2 px-3 text-xs text-danger border-rose-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Revoke Verification
                  </button>
                )}
                <button
                  disabled={acting}
                  onClick={() => takeAction('suspend')}
                  className="btn-primary bg-danger hover:bg-red-600 py-2 px-3 text-xs"
                >
                  <Ban className="h-3.5 w-3.5" /> Suspend Account
                </button>
              </div>
            </div>

            {/* Audit Trail */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slatetext mb-2">
                Verification Audit Trail
              </h3>
              {details.auditLogs?.length === 0 ? (
                <p className="text-xs text-slatetext">No prior audit entries for this user.</p>
              ) : (
                <div className="space-y-2">
                  {details.auditLogs.map((log) => (
                    <div
                      key={log._id}
                      className="flex justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                    >
                      <div>
                        <span className="font-bold text-primary">{log.action}</span> by{' '}
                        <strong>{log.adminId?.fullName}</strong>
                        {log.reason && <span className="text-slatetext"> — {log.reason}</span>}
                      </div>
                      <span className="text-slatetext">{formatRelativeTime(log.timestamp)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVerificationPage;
