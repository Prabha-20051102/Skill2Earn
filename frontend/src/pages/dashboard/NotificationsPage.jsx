import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Check } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import api, { formatRelativeTime } from '../../services/api';
import EmptyState from '../../components/common/EmptyState';

const NotificationsPage = () => {
  const { notifications, unreadNotifications, setNotifications, setUnreadNotifications } = useSocket();

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotifications(0);
  };

  const markOneRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadNotifications((c) => Math.max(0, c - 1));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">Notification Center</h1>
          <p className="text-sm text-slatetext">
            {unreadNotifications} unread notification(s) across tasks, applications, verification, and payments.
          </p>
        </div>
        {unreadNotifications > 0 && (
          <button onClick={markAllRead} className="btn-secondary">
            <CheckCheck className="h-4 w-4 text-primary" /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="Events and updates will appear here in real time." />
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex flex-wrap items-center justify-between gap-4 p-4 ${
                !n.isRead ? 'bg-primary/[0.03]' : ''
              }`}
            >
              <Link
                to={n.link || '/dashboard'}
                onClick={() => !n.isRead && markOneRead(n._id)}
                className="flex-1 min-w-0 space-y-1"
              >
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-primary" />}
                  <p className="text-sm font-bold text-navy dark:text-white">{n.title}</p>
                  <span className="text-xs text-slatetext">· {formatRelativeTime(n.createdAt)}</span>
                </div>
                <p className="text-xs text-slatetext dark:text-slate-300">{n.message}</p>
              </Link>
              {!n.isRead && (
                <button
                  onClick={() => markOneRead(n._id)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Check className="h-3.5 w-3.5" /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
