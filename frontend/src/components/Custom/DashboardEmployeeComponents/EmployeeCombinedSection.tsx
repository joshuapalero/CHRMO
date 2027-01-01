import { useState, useCallback, useMemo, memo, useEffect } from 'react';
import { LayoutDashboard, BarChart3, LucideIcon } from 'lucide-react';

import EventsAndHolidays from './EventsAndHolidays';
import AnnouncementSection from './AnnouncementSection';
import { PerformancePieChart } from '../../CustomUI';
import { fetchReviews, InternalReviewListResponse } from '../../../api/performanceApi';
import { InternalReview } from '../../../types/performance';
import { useAuth } from '../../../hooks/useAuth';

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
      <p className="text-sm font-medium text-zinc-700">Loading...</p>
    </div>
  </div>
));

LoadingOverlay.displayName = 'LoadingOverlay';

export default function EmployeeCombinedSection({ searchQuery = "" }: { searchQuery?: string }) {
  const [activeTab, setActiveTab] = useState('analytics');
  const [isLoading, setIsLoading] = useState(false);
  // @ts-ignore
  const { user } = useAuth();
  
  // Performance evaluation state - real data from API
  const [performanceData, setPerformanceData] = useState<InternalReview[] | null>(null);
  const [performanceLoading, setPerformanceLoading] = useState(true);

  // Fetch employee's own performance reviews
  useEffect(() => {
    const fetchMyPerformance = async () => {
      if (!user?.id) return;
      
      try {
        setPerformanceLoading(true);
        const response: InternalReviewListResponse = await fetchReviews({ employeeId: String(user.id) });
        
        if (response.success && response.reviews) {
            setPerformanceData(response.reviews);
        }
      } catch (error) {
        console.error("Failed to fetch my performance data:", error);
        setPerformanceData([]);
      } finally {
        setPerformanceLoading(false);
      }
    };

    fetchMyPerformance();
  }, [user?.id]);

  // Calculate distribution from reviews
  const distribution = useMemo(() => {
      if (!performanceData || !Array.isArray(performanceData)) return undefined;

      const dist: { outstanding: number; exceedsExpectations: number; meetsExpectations: number; needsImprovement: number; poorPerformance: number; totalRating: number } = {
        outstanding: 0,
        exceedsExpectations: 0,
        meetsExpectations: 0,
        needsImprovement: 0,
        poorPerformance: 0,
        totalRating: performanceData.length // Adding missing field
      };

      (performanceData as InternalReview[]).forEach((review: InternalReview) => {
        // Prioritize total_score, then fallbacks
        const score = review.totalScore !== undefined ? review.totalScore : 
                      (review.reviewerRatingScore !== undefined ? review.reviewerRatingScore : review.selfRatingScore);
        
        if (score !== null && score !== undefined) {
             const numericScore = Number(score);
             // Standard rounding for adjectival rating
             if (numericScore >= 4.5) dist.outstanding++;
             else if (numericScore >= 3.5) dist.exceedsExpectations++;
             else if (numericScore >= 2.5) dist.meetsExpectations++;
             else if (numericScore >= 1.5) dist.needsImprovement++;
             else dist.poorPerformance++;
        }
      });
      
      return dist;
  }, [performanceData]);

  const tabs: Tab[] = useMemo(() => [
    { id: 'analytics', label: 'Analytics & Updates', icon: BarChart3 },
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



  const analyticsContent = useMemo(() => (
    <>
      <div className="mb-6">
        <PerformancePieChart reportData={distribution} isLoading={performanceLoading} />
      </div>
      <div className="mb-6">
        <AnnouncementSection searchQuery={searchQuery} />
      </div>
    </>
  ), [distribution, performanceLoading, searchQuery]);

  return (
    <div className="saas-card p-6 relative">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2 text-zinc-950">
            <LayoutDashboard className="w-5 h-5 text-emerald-700" strokeWidth={1.75} />
            <h2 className="text-lg font-semibold tracking-tight">Dashboard overview</h2>
          </div>
          <p className="text-sm text-zinc-600 mt-0.5">Manage your time and stay updated</p>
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
          {analyticsContent}
        </div>
      </div>
    </div>
  );
}
