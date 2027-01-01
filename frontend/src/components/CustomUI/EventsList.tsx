import { memo, useMemo } from "react";
import { Calendar, Clock, Star } from "lucide-react";
import { getEventStyles } from '@/components/Custom/CalendarComponents/shared/utils/calendarItemUtils';

interface Event {
  id?: string | number;
  title: string;
  date: string;
  type: string;
  priority?: string;
}

interface ItemProps {
  title: string;
  date: string;
  type: string;
  priority?: string;
}

/* -------------------- Memoized Event Item -------------------- */
const EventItem = memo(({ title, date, type, priority }: ItemProps) => {
  const dateObj = new Date(date);
  const day = dateObj.getDate();
  const month = dateObj.toLocaleString('default', { month: 'short' });

  const eventConfig = useMemo(() => {
    return getEventStyles(type, title, priority);
  }, [type, title, priority]);

  return (
    <div className="flex items-center gap-3.5 p-3 bg-white border border-zinc-200 rounded-sm hover:bg-zinc-50 transition-colors">
      {/* Calendar Leaf Date */}
      <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-sm border shrink-0 tabular-nums ${eventConfig.bgColor} ${eventConfig.borderColor} ${eventConfig.textColor}`}>
        <span className="text-[11px] font-medium leading-tight">{month}</span>
        <span className="text-base font-semibold leading-tight">{day}</span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-sm border ${eventConfig.badgeBg} ${eventConfig.badgeText} border-current/15`}>
            {type}
          </span>
        </div>
        <h5 className="text-sm font-semibold text-zinc-950 truncate">
          {title}
        </h5>
        <div className="flex items-center gap-1 text-xs text-zinc-600 mt-0.5">
          <Clock className="w-3.5 h-3.5" />
          <span>All day</span>
        </div>
      </div>
    </div>
  );
});
EventItem.displayName = "EventItem";

interface EventsListProps {
  events?: Event[];
}

/* -------------------- Main Events List -------------------- */
function EventsList({ events = [] }: EventsListProps) {
  if (!events.length) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-zinc-50/70 rounded-sm border border-dashed border-zinc-300">
        <div className="bg-white p-2.5 rounded-sm border border-zinc-200 mb-2.5">
          <Calendar className="w-5 h-5 text-zinc-500" strokeWidth={1.75} />
        </div>
        <h4 className="text-sm font-semibold text-zinc-900">No upcoming events</h4>
        <p className="text-xs text-zinc-600 mt-0.5">Enjoy your day.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-zinc-950 flex items-center gap-2">
          <Star className="w-4 h-4 text-emerald-700" strokeWidth={1.75} />
          Upcoming events
        </h4>
      </div>
      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-premium">
        {events.map((event, index) => (
          <EventItem
            key={event.id ? `${event.id}-${index}` : `event-${index}`}
            title={event.title}
            date={event.date}
            type={event.type}
            priority={event.priority}
          />
        ))}
      </div>
    </div>
  );
}

export default memo(EventsList);
