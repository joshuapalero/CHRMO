import React from 'react';
import { Calendar as CalendarIcon, ChevronRight } from 'lucide-react';
import { CalendarEvent } from '@/types/calendar';
import { useNavigate } from 'react-router-dom';

interface EventListCardProps {
  events: CalendarEvent[];
  isLoading?: boolean;
}

export default function EventListCard({ events, isLoading }: EventListCardProps) {
  const navigate = useNavigate();
  
  // Get upcoming events (sorted by date)
  const upcomingEvents = [...events]
    .filter(e => new Date(e.startDate || e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((a, b) => new Date(a.startDate || a.date).getTime() - new Date(b.startDate || b.date).getTime())
    .slice(0, 3);

  return (
    <div className="bg-white p-5 rounded-sm border border-zinc-200 flex flex-col h-full">
      <div className="flex items-center justify-between mb-3.5">
        <div className="w-8 h-8 bg-emerald-50 border border-emerald-200 rounded-sm flex items-center justify-center">
          <CalendarIcon className="w-4 h-4 text-emerald-700" strokeWidth={1.75} />
        </div>
        <button
          type="button"
          onClick={() => navigate('/employee-dashboard/calendar')}
          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5 transition-colors"
        >
          View calendar <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <h3 className="text-sm font-semibold text-zinc-950 mb-3">Upcoming events</h3>

      {isLoading ? (
        <div className="space-y-2.5 animate-pulse">
          <div className="h-4 bg-zinc-100 rounded-sm w-3/4" />
          <div className="h-4 bg-zinc-100 rounded-sm w-1/2" />
        </div>
      ) : upcomingEvents.length > 0 ? (
        <div className="space-y-2.5 flex-1">
          {upcomingEvents.map((event) => (
            <button
              type="button"
              key={event.id}
              className="w-full text-left group p-2 -mx-2 rounded-sm hover:bg-zinc-50 transition-colors"
              onClick={() => navigate('/employee-dashboard/calendar')}
            >
              <p className="text-sm font-medium text-zinc-900 truncate group-hover:text-emerald-700 transition-colors">
                {event.title}
              </p>
              <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                {new Date(event.startDate || event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center py-4">
          <p className="text-sm text-zinc-500">No upcoming events</p>
        </div>
      )}
    </div>
  );
}
