import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Play, CheckSquare, CheckCircle2, Send, Trash2 } from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

const MyWorkPage = () => {
  const { isTaskProvider, isSkillProvider } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState(isSkillProvider ? 'assigned' : 'posted');
  const [posted, setPosted] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWork = async () => {
    setLoading(true);
    try {
      const promises = [];
      if (isTaskProvider) promises.push(api.get('/tasks/my/posted').then((r) => setPosted(r.data.tasks || [])));
      if (isSkillProvider) promises.push(api.get('/tasks/my/assigned').then((r) => setAssigned(r.data.tasks || [])));
      await Promise.all(promises);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWork();
  }, [isTaskProvider, isSkillProvider]);

  const handleTransition = async (taskId, nextStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: nextStatus });
      toast.success(`Task moved to ${nextStatus}`);
      loadWork();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    }
  };

  const handlePublish = async (taskId) => {
    try {
      await api.post(`/tasks/${taskId}/publish`);
      toast.success('Task published!');
      loadWork();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot publish task');
    }
  };

  const handleDeleteDraft = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Draft removed');
      loadWork();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete draft');
    }
  };

  const activeList = tab === 'posted' ? posted : assigned;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">My Work & Task Workflow</h1>
          <p className="text-sm text-slatetext">
            Manage task lifecycle from Draft and Open through In Progress and Completion Confirmation.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {isSkillProvider && (
            <button
              onClick={() => setTab('assigned')}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors ${
                tab === 'assigned' ? 'bg-primary text-white' : 'text-slatetext'
              }`}
            >
              Assigned to Me ({assigned.length})
            </button>
          )}
          {isTaskProvider && (
            <button
              onClick={() => setTab('posted')}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors ${
                tab === 'posted' ? 'bg-primary text-white' : 'text-slatetext'
              }`}
            >
              Posted by Me ({posted.length})
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="card h-64 animate-pulse" />
      ) : activeList.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={tab === 'posted' ? 'No tasks posted yet' : 'No assigned work yet'}
          description={
            tab === 'posted'
              ? 'Post a local task or save a draft to get started.'
              : 'Apply for open tasks to get assigned.'
          }
          action={
            <Link to={tab === 'posted' ? '/dashboard/post-task' : '/explore'} className="btn-primary">
              {tab === 'posted' ? 'Post a Task' : 'Explore Tasks'}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {activeList.map((task) => (
            <div key={task._id} className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/tasks/${task._id}`}
                    className="text-base font-bold text-navy hover:text-primary dark:text-white"
                  >
                    {task.title}
                  </Link>
                  <StatusBadge status={task.status} size="xs" />
                </div>
                <p className="text-xs text-slatetext">
                  {task.category} · {task.location} · <strong>{formatINR(task.budget)}</strong> · Created{' '}
                  {formatDate(task.createdAt)}
                </p>
                {tab === 'posted' && (
                  <p className="text-xs text-slatetext">
                    Applications: <strong>{task.applicationsCount || 0}</strong>
                    {task.assignedWorker && ` · Assigned to ${task.assignedWorker.fullName}`}
                  </p>
                )}
                {tab === 'assigned' && task.provider && (
                  <p className="text-xs text-slatetext">
                    Task Provider: <strong>{task.provider.fullName}</strong>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link to={`/tasks/${task._id}`} className="btn-secondary py-2 px-3 text-xs">
                  View Details
                </Link>

                {tab === 'posted' && task.status === 'Draft' && (
                  <>
                    <button onClick={() => handlePublish(task._id)} className="btn-primary py-2 px-3 text-xs">
                      <Send className="h-3.5 w-3.5" /> Publish
                    </button>
                    <button
                      onClick={() => handleDeleteDraft(task._id)}
                      className="btn-secondary py-2 px-3 text-xs text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                {tab === 'posted' && task.status === 'Awaiting Confirmation' && (
                  <button
                    onClick={() => handleTransition(task._id, 'Completed')}
                    className="btn-accent py-2 px-3 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Completion
                  </button>
                )}

                {tab === 'assigned' && task.status === 'Assigned' && (
                  <button
                    onClick={() => handleTransition(task._id, 'In Progress')}
                    className="btn-primary py-2 px-3 text-xs"
                  >
                    <Play className="h-3.5 w-3.5" /> Start Work
                  </button>
                )}

                {tab === 'assigned' && task.status === 'In Progress' && (
                  <button
                    onClick={() => handleTransition(task._id, 'Awaiting Confirmation')}
                    className="btn-accent py-2 px-3 text-xs"
                  >
                    <CheckSquare className="h-3.5 w-3.5" /> Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyWorkPage;
