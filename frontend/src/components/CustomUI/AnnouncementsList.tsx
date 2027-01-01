import { memo, useMemo } from "react";
import { Bell, Calendar, AlertCircle, LucideIcon } from "lucide-react";

interface Announcement {
  id: string | number;
  title: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
}

interface ItemProps {
  title: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
}

/* -------------------- Memoized Item Component -------------------- */
const AnnouncementItem = memo(({ title, date, priority }: ItemProps) => {
  const priorityConfig = useMemo(() => {
    switch (priority) {
      case "high":
        return { color: "bg-red-50 text-red-700 border-red-200", label: "High", icon: AlertCircle };
      case "medium":
        return { color: "bg-amber-50 text-amber-800 border-amber-200", label: "Medium", icon: Bell };
      case "low":
        return { color: "bg-zinc-50 text-zinc-700 border-zinc-200", label: "Low", icon: Calendar };
      default:
        return { color: "bg-zinc-50 text-zinc-700 border-zinc-200", label: "Notice", icon: Calendar };
    }
  }, [priority]);

  const Icon: LucideIcon = priorityConfig.icon;

  return (
    <div className="flex items-start gap-3.5 p-3.5 bg-white border border-zinc-200 rounded-sm hover:bg-zinc-50 transition-colors">
      <div className={`p-2 rounded-sm border ${priorityConfig.color} shrink-0`}>
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </div>
      <div className="flex-1 min-w-0">
        <h5 className="text-sm font-semibold text-zinc-950 mb-1 truncate">
          {title}
        </h5>
        <div className="flex items-center gap-2 text-xs text-zinc-600 tabular-nums">
          <span className={`px-1.5 py-0.5 rounded-sm border font-medium ${priorityConfig.color}`}>
            {priorityConfig.label}
          </span>
          <span aria-hidden="true">·</span>
          <span>{date}</span>
        </div>
      </div>
    </div>
  );
});
AnnouncementItem.displayName = "AnnouncementItem";

interface AnnouncementsListProps {
  announcements?: Announcement[];
}

/* -------------------- Main Announcements List -------------------- */
function AnnouncementsList({ announcements = [] }: AnnouncementsListProps) {
  if (!announcements.length) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-zinc-50/70 rounded-sm border border-dashed border-zinc-300">
        <div className="bg-white p-2.5 rounded-sm border border-zinc-200 mb-2.5">
          <Bell className="w-5 h-5 text-zinc-500" strokeWidth={1.75} />
        </div>
        <h4 className="text-sm font-semibold text-zinc-900">No announcements</h4>
        <p className="text-xs text-zinc-600 mt-0.5">Check back later for updates.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-zinc-950 flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-700" strokeWidth={1.75} />
          Announcements
        </h4>
      </div>

      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-premium">
        {announcements.map((a) => (
          <AnnouncementItem
            key={a.id}
            title={a.title}
            date={a.date}
            priority={a.priority}
          />
        ))}
      </div>
    </div>
  );
}

export default memo(AnnouncementsList);
