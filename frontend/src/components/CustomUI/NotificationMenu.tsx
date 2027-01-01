import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  X,
  Check,
  CheckCheck,
  AlertCircle,
  FileText,
  Calendar,
  Clock,
  RefreshCw,
  Search,
  LucideIcon,
} from "lucide-react";
import { notificationApi } from "@/api/notificationApi";
import { useAuthStore } from "@/stores";

interface NotificationStyle {
  icon: LucideIcon;
  color: string;
  bg: string;
}

const getNotificationStyle = (type: string): NotificationStyle => {
  const styles: Record<string, NotificationStyle> = {
    leave_request: { icon: Calendar, color: "text-zinc-700", bg: "bg-zinc-100" },
    leave_process: { icon: RefreshCw, color: "text-zinc-700", bg: "bg-zinc-100" },
    leave_finalize: { icon: Check, color: "text-emerald-700", bg: "bg-emerald-50" },
    leave_approval: { icon: Check, color: "text-emerald-700", bg: "bg-emerald-50" },
    leave_rejection: { icon: X, color: "text-red-700", bg: "bg-red-50" },
    dtr_request: { icon: Clock, color: "text-zinc-700", bg: "bg-zinc-100" },
    dtr_approval: { icon: Check, color: "text-emerald-700", bg: "bg-emerald-50" },
    dtr_rejection: { icon: X, color: "text-red-700", bg: "bg-red-50" },
    memo_request: { icon: FileText, color: "text-zinc-700", bg: "bg-zinc-100" },
    memo_acknowledged: { icon: Check, color: "text-emerald-700", bg: "bg-emerald-50" },
    event_created: { icon: Calendar, color: "text-zinc-700", bg: "bg-zinc-100" },
    job_application_pending: { icon: Calendar, color: "text-zinc-700", bg: "bg-zinc-100" },
    job_application_screening: { icon: Search, color: "text-zinc-700", bg: "bg-zinc-100" },
    job_application_interview: { icon: Clock, color: "text-zinc-700", bg: "bg-zinc-100" },
    job_application_hired: { icon: Check, color: "text-emerald-700", bg: "bg-emerald-50" },
    job_application_rejected: { icon: X, color: "text-red-700", bg: "bg-red-50" },
  };
  return styles[type] || { icon: Bell, color: "text-zinc-700", bg: "bg-zinc-100" };
};

const formatTimeAgo = (dateString?: string) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

interface NotificationItem {
  notificationId: string | number;
  type: string;
  title: string;
  message: string;
  status: "read" | "unread";
  createdAt: string;
  senderId?: string;
  referenceId?: number;
  link?: string;
  metadata?: string;
}

interface NotificationResponse {
  success: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
}

export default function NotificationMenu() {
  const { isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await notificationApi.getNotifications({ limit: 20, offset: 0 });
      const data = response.data as NotificationResponse;
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(typeof data.unreadCount === "number" ? data.unreadCount : 0);
    } catch (err) {
      console.error("Notification fetch error:", err);
      setError("Unable to load notifications");
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const response = await notificationApi.getUnreadCount();
      const data = response.data as { success: boolean; unreadCount: number };
      setUnreadCount(typeof data.unreadCount === "number" ? data.unreadCount : 0);
    } catch (err) {
      console.error("Unread count fetch error:", err);
    }
  }, [isAuthenticated]);

  const handleMarkAsRead = useCallback(async (id: string | number) => {
    if (!isAuthenticated) return;
    try {
      await notificationApi.markAsRead(id);
      setNotifications(prev => prev.map(n =>
        n.notificationId === id ? { ...n, status: "read" } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Mark as read error:", err);
    }
  }, [isAuthenticated]);

  const handleDelete = useCallback(async (id: string | number) => {
    if (!isAuthenticated) return;
    try {
      const target = notifications.find(n => n.notificationId === id);
      await notificationApi.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.notificationId !== id));
      if (target?.status === "unread") {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Delete notification error:", err);
    }
  }, [isAuthenticated, notifications]);

  const handleMarkAllAsRead = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const unreadNotifications = notifications.filter(n => n.status === "unread");
      await Promise.all(unreadNotifications.map(n => notificationApi.markAsRead(n.notificationId)));
      setNotifications(prev => prev.map(n => ({ ...n, status: "read" })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all as read error:", err);
    }
  }, [isAuthenticated, notifications]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    fetchNotifications();
    const pollInterval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(pollInterval);
  }, [isAuthenticated, fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    if (isOpen) fetchNotifications();
  }, [isOpen, fetchNotifications]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={menuRef}>
      {/* Bell Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 w-9 relative flex items-center justify-center rounded-[var(--radius-sm)] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
        aria-label="Notifications"
      >
        <Bell strokeWidth={1.75} className="w-[18px] h-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 flex items-center justify-center text-[10px] font-semibold leading-none text-white bg-red-600 rounded-full ring-2 ring-white tabular-nums">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Clean Flat Popover */}
      {isOpen && (
        <div className="absolute top-11 right-0 w-80 sm:w-96 bg-white border border-[var(--zed-border-light)] rounded-[var(--radius-sm)] shadow-[var(--zed-shadow-md)] z-50 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-white border-b border-[var(--zed-border-subtle)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-zinc-950">Notifications</h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded-[var(--radius-sm)] bg-emerald-50 text-emerald-800 font-mono tabular-nums leading-none">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-900 transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={fetchNotifications}
                className="p-1.5 rounded-[var(--radius-sm)] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                aria-label="Refresh notifications"
              >
                <RefreshCw strokeWidth={1.75} className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[var(--zed-border-subtle)] scrollbar-premium">
            {isLoading ? (
              <div className="py-10 px-4 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-700 border-t-transparent mx-auto mb-2.5" />
                <p className="text-sm text-zinc-600">Loading notifications...</p>
              </div>
            ) : error ? (
              <div className="py-10 px-4 text-center">
                <AlertCircle className="w-7 h-7 text-red-500 mx-auto mb-2" />
                <p className="text-sm text-zinc-700 mb-2">{error}</p>
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-900 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <Bell strokeWidth={1.5} className="w-7 h-7 text-zinc-300 mx-auto mb-2" />
                <p className="text-sm text-zinc-600">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const style = getNotificationStyle(notification.type);
                const IconComponent = style.icon;
                const isUnread = notification.status === "unread";

                return (
                  <div
                    key={notification.notificationId}
                    onClick={() => {
                      if (isUnread) handleMarkAsRead(notification.notificationId);
                      if (notification.link) {
                        navigate(notification.link);
                        setIsOpen(false);
                      }
                    }}
                    className={`group flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
                      isUnread
                        ? "bg-emerald-50/35 hover:bg-emerald-50/60"
                        : "bg-white hover:bg-zinc-50"
                    }`}
                  >
                    <div className={`shrink-0 w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center mt-0.5 ${style.bg}`}>
                      <IconComponent strokeWidth={1.75} className={`w-4 h-4 ${style.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className={`text-sm leading-snug truncate ${isUnread ? "font-semibold text-zinc-950" : "font-medium text-zinc-800"}`}>
                          {notification.title || "Notification"}
                        </p>
                        {isUnread && (
                          <span className="w-2 h-2 bg-emerald-600 rounded-full shrink-0" />
                        )}
                      </div>
                      {notification.message && (
                        <p className="text-[13px] text-zinc-600 line-clamp-2 mt-0.5 leading-snug">
                          {notification.message}
                        </p>
                      )}
                      <p className="text-xs text-zinc-500 mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notification.notificationId);
                      }}
                      className="shrink-0 p-1 rounded-[var(--radius-sm)] text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                      aria-label="Dismiss notification"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
