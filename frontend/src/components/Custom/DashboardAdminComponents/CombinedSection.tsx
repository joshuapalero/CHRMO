import { useState, useCallback, useMemo, memo, useEffect } from 'react';
import { BarChart3, Bell, LayoutDashboard, LucideIcon } from 'lucide-react';
import { PerformancePieChart, AnnouncementsList, EventsList, HolidaysList } from "../../CustomUI";
import { attendanceApi } from '../../../api/attendanceApi';
import { announcementApi } from '../../../api/announcementApi';
import { eventApi } from '../../../api/eventApi';
import { fetchRatingDistribution } from '../../../api/performanceApi';

interface ReportData {
  outstanding?: number;
  exceedsExpectations?: number;
  meetsExpectations?: number;
  needsImprovement?: number;
  poorPerformance?: number;
}

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface TabButtonProps {
  tab: Tab;
  isActive: boolean;
  isLoading: boolean;
  onClick: () => void;
}

// Memoized Tab Button Component
const TabButton = memo(({ tab, isActive, isLoading, onClick }: TabButtonProps) => {
  const Icon = tab.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={`saas-tab ${isActive ? 'saas-tab-active' : ''} ${
        isLoading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      }`}
    >
      <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-zinc-500'}`} />
      <span>{tab.label}</span>
    </button>
  );
});

TabButton.displayName = 'TabButton';

// Memoized Loading Overlay
const LoadingOverlay = memo(() => (
  <div className="absolute inset-0 flex items-center justify-center bg-white/75 rounded-sm z-20">
    <div className="flex items-center gap-3 bg-white px-5 py-3.5 rounded-sm border border-zinc-200">
      <div className="animate-spin rounded-full h-5 w-5 border-2 border-zinc-200 border-t-emerald-700" />
      <p className="text-sm font-medium text-zinc-700">Loading data...</p>
    </div>
  </div>
));

LoadingOverlay.displayName = 'LoadingOverlay';

interface Announcement {
  id: number | string;
  title: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  date: string;
  startDate?: string;
  createdAt?: string;
}

interface Event {
  id: number | string;
  title: string;
  date: string;
  type: string;
  startDate?: string;
  description?: string | null;
}

interface Holiday {
  id: number;
  name: string;
  date: string;
  type: string;
}

export default function CombinedSection({ searchQuery = "" }: { searchQuery?: string }) {
  const [activeTab, setActiveTab] = useState('charts');
  const [isLoading, setIsLoading] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [upcomingHolidays, setUpcomingHolidays] = useState<Array<{ id: string; title: string; date: string; type: string; isHoliday: boolean }>>([]);
  
  // Performance evaluation state - real data from API
  const [performanceData, setPerformanceData] = useState<ReportData | null>(null);
  const [performanceLoading, setPerformanceLoading] = useState(true);

  // ... useEffect for fetching ...

  const filteredAnnouncements = useMemo(() => {
    if (!searchQuery) return announcements;
    const query = searchQuery.toLowerCase();
    return announcements.filter(a => a.title.toLowerCase().includes(query) || a.content.toLowerCase().includes(query));
  }, [announcements, searchQuery]);

  const filteredEvents = useMemo(() => {
    if (!searchQuery) return events;
    const query = searchQuery.toLowerCase();
    return events.filter(e => e.title.toLowerCase().includes(query) || (e.description && e.description.toLowerCase().includes(query)));
  }, [events, searchQuery]);

  const filteredHolidays = useMemo(() => {
    if (!searchQuery) return upcomingHolidays;
    const query = searchQuery.toLowerCase();
    return upcomingHolidays.filter(h => h.title.toLowerCase().includes(query) || h.type.toLowerCase().includes(query));
  }, [upcomingHolidays, searchQuery]);

  const tabs: Tab[] = useMemo(() => [
    { id: 'charts', label: 'Analytics Overview', icon: BarChart3 },
    { id: 'announcements', label: 'Announcements & Events', icon: Bell },
  ], []);

  // Memoized tab change handler
  const handleTabChange = useCallback((tab: string) => {
    if (tab === activeTab) return;
    setIsLoading(true);
    requestAnimationFrame(() => {
      setTimeout(() => {
        setActiveTab(tab);
        setIsLoading(false);
      }, 400);
    });
  }, [activeTab]);

  // Memoized content rendering - No card wrappers, just content directly
  const chartContent = useMemo(() => (
    <>
      <div className="mb-6">
        <PerformancePieChart reportData={performanceData ?? undefined} isLoading={performanceLoading} />
      </div>
      <div className="mb-6">
        <HolidaysList holidays={filteredHolidays} />
      </div>
    </>
  ), [performanceData, performanceLoading, filteredHolidays]);

  // Announcements and Events together - No card wrappers
  const announcementContent = useMemo(() => (
    <>
      <div className="mb-6">
        <AnnouncementsList announcements={filteredAnnouncements} />
      </div>
      <div className="mb-6">
        <EventsList events={filteredEvents} />
      </div>
    </>
  ), [filteredAnnouncements, filteredEvents]);

  return (
    <div className="saas-card p-6 relative">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2 text-zinc-950">
            <LayoutDashboard className="w-5 h-5 text-emerald-700" strokeWidth={1.75} />
            <h2 className="text-lg font-semibold tracking-tight">Dashboard overview</h2>
          </div>
          <p className="text-sm text-zinc-600 mt-0.5">Real-time metrics and updates</p>
        </div>

        {/* Segmented SaaS Tabs */}
        <div className="saas-tabs self-start md:self-auto">
          {tabs.map((tab) => (
            <TabButton
              key={tab.id}
              tab={tab}
              isActive={activeTab === tab.id}
              isLoading={isLoading}
              onClick={() => handleTabChange(tab.id)}
            />
          ))}
        </div>
      </div>

      {/* Content Section */}
      <div className="relative min-h-[360px]">
        {isLoading && <LoadingOverlay />}
        <div
          className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-opacity duration-200 ${
            isLoading ? 'opacity-40' : 'opacity-100'
          }`}
        >
          {activeTab === 'charts' ? chartContent : announcementContent}
        </div>
      </div>
    </div>
  );
}
