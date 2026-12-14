import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const loadNotifications = async () => {
    if (!user || user.role !== 'vendor') return;
    try {
      const res = await api.getNotifications();
      setItems(res.notifications || []);
      setUnread(res.unreadCount || 0);
    } catch {
      // Ignore silent background polling failure
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 15000);
    return () => clearInterval(timer);
  }, [user?.id]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  if (!user || user.role !== 'vendor') return null;

  const markAll = async () => {
    await api.markNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          setOpen((v) => !v);
          if (!open) loadNotifications();
        }}
        className="relative p-2 rounded-lg text-[#0F3D2E] hover:bg-[#F3EDE0] transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B42318] text-white text-[10px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white border border-[#E6DCC7] shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#FAF7F0] border-b border-[#E6DCC7]">
            <span className="text-sm font-bold text-[#0F3D2E]">Notifications</span>
            {unread > 0 && (
              <button
                onClick={markAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533C] hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#F3EDE0]">
            {items.length === 0 ? (
              <p className="p-4 text-sm text-slate-500 text-center">No notifications yet.</p>
            ) : (
              items.slice(0, 8).map((n) => (
                <div
                  key={n.notificationId}
                  className={`px-4 py-3 text-sm ${n.isRead ? 'bg-white' : 'bg-[#F4FAF6]'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F3D2E]">{n.title}</span>
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#14533C] shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
