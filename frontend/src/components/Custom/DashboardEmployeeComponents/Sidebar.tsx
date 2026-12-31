import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, ChevronDown, ChevronRight, LucideIcon, Shield } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';

interface NavItem {
  name: string;
  icon: LucideIcon;
  path?: string;
  action?: string;
  children?: { name: string; action?: string; path?: string }[];
}

interface SidebarProps {
  isOpen: boolean;
  navItems: NavItem[];
  onLogout: () => void;
  onSectionChange?: (section: string) => void;
  userRole?: string;
}

export default function Sidebar({ isOpen, navItems, onLogout, onSectionChange, userRole }: SidebarProps) {
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const sidebarOpen = isOpen; 
  const setPortalView = useAuthStore((state) => state.setPortalView);

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  const isActive = (action?: string) => {
    if (!action) return false;
    if (action === 'dashboard') {
        return location.pathname === '/employee-dashboard' || location.pathname === '/employee-dashboard/';
    }
    return location.pathname.includes(action);
  };

  const handleSwitchToAdminPortal = (e: React.MouseEvent) => {
    e.preventDefault();
    // 100% SUCCESS: Revert portal view to admin/hr to see all data
    setPortalView(false);
    // Clear all cached queries to prevent showing employee data in admin portal
    queryClient.invalidateQueries();
    navigate('/admin-dashboard');
  };

  return (
    <aside 
      className={`saas-sidebar bg-gradient-to-r from-emerald-950 to-green-800 text-white shadow-[var(--zed-shadow-sm)] flex flex-col justify-between transition-all duration-300 z-40 min-h-screen sticky top-0 overflow-y-auto border-r border-white/15 ${sidebarOpen ? 'w-72' : 'w-20'}`}
      style={{
        scrollbarWidth: 'none',
      }}
    >
      <div className="flex flex-col">
        <div className={`border-b border-white/15 flex flex-col items-center justify-center flex-shrink-0 py-8 transition-all duration-300 ${
              sidebarOpen ? 'px-6' : 'px-2'}`}>
            <img 
              src="/Logo.Municipal of Meycuayan.png" 
              alt="Meycauayan Logo" 
              className={`transition-all duration-300 object-contain drop-shadow-sm ${sidebarOpen ? 'w-20 h-20' : 'w-12 h-12'}`}
            />
             {sidebarOpen && (<div className="mt-5 text-center transition-all duration-300">
                <h1 className="text-[15px] font-bold tracking-tight text-white leading-snug">Employee Portal</h1>
                <p className="text-xs font-medium text-emerald-100 mt-1.5 leading-snug">City Human Resource Management Officer</p>
              </div>
            )}
        </div>

        <nav className="p-4 flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const hasChildren = item.children && item.children.length > 0;
            const isOpen = openDropdowns[item.name];
            const active = isActive(item.action);

            const mainOnClick = () => {
              if (hasChildren) {
                toggleDropdown(item.name);
              }
              if (item.action && onSectionChange) {
                onSectionChange(item.action);
              }
            };

            return (
              <div key={item.name} className="w-full">
                {item.path ? (
                  <Link
                    to={item.path}
                    onClick={mainOnClick}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-sm)] text-[15px] transition-colors duration-150 group relative ${
                      active && !hasChildren 
                      ? 'bg-white/20 text-white font-semibold border border-white/25' 
                      : 'text-emerald-50/95 hover:bg-white/10 hover:text-white font-medium border border-transparent'
                    }`}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 transition-colors duration-150 ${active && !hasChildren ? 'text-white' : 'text-emerald-100/90 group-hover:text-white'}`} />
                    {sidebarOpen && <span className="flex-1 text-left">{item.name}</span>}
                    {sidebarOpen && hasChildren && (
                      isOpen ? <ChevronDown className="w-4 h-4 opacity-80" /> : <ChevronRight className="w-4 h-4 opacity-80" />
                    )}
                  </Link>
                ) : (
                  <button
                    onClick={mainOnClick}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-sm)] text-[15px] transition-colors duration-150 group relative ${
                      active && !hasChildren 
                      ? 'bg-white/20 text-white font-semibold border border-white/25' 
                      : 'text-emerald-50/95 hover:bg-white/10 hover:text-white font-medium border border-transparent'
                    }`}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 transition-colors duration-150 ${active && !hasChildren ? 'text-white' : 'text-emerald-100/90 group-hover:text-white'}`} />
                    {sidebarOpen && <span className="flex-1 text-left">{item.name}</span>}
                    {sidebarOpen && hasChildren && (
                      isOpen ? <ChevronDown className="w-4 h-4 opacity-80" /> : <ChevronRight className="w-4 h-4 opacity-80" />
                    )}
                  </button>
                )}
                {hasChildren && isOpen && sidebarOpen && (
                  <div className="ml-5 pl-3 mt-1.5 mb-2 space-y-1 border-l border-white/20">
                    {item.children?.map((child) => {
                      const childActive = isActive(child.action);

                      const childOnClick = () => {
                        if (child.action && onSectionChange) {
                          onSectionChange(child.action);
                        }
                      };

                      return (
                        <div key={child.name} className="w-full">
                          {child.path ? (
                            <Link
                              to={child.path}
                              onClick={childOnClick}
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] text-sm transition-colors duration-150 ${
                              childActive 
                                  ? 'bg-white/20 text-white font-semibold border border-white/20' 
                                  : 'text-emerald-50/90 hover:bg-white/10 hover:text-white font-medium border border-transparent'
                              }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${childActive ? 'bg-white' : 'bg-emerald-200/60'}`}></span>
                            <span>{child.name}</span>
                            </Link>
                          ) : (
                             <button
                               onClick={childOnClick}
                               className={`w-full flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] text-sm transition-colors duration-150 ${
                                 childActive 
                                     ? 'bg-white/20 text-white font-semibold border border-white/20' 
                                     : 'text-emerald-50/90 hover:bg-white/10 hover:text-white font-medium border border-transparent'
                                 }`}
                             >
                               <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${childActive ? 'bg-white' : 'bg-emerald-200/60'}`}></span>
                               <span>{child.name}</span>
                             </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/15 flex-shrink-0 bg-black/15 space-y-2.5">
        {['Administrator', 'Human Resource'].includes(userRole || '') && (
          <button
            onClick={handleSwitchToAdminPortal}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-white font-semibold bg-white/15 hover:bg-white/25 rounded-[var(--radius-sm)] transition-colors border border-white/25 text-sm"
          >
            <Shield className="w-4 h-4 flex-shrink-0" />
            {sidebarOpen && (userRole === 'Human Resource' ? 'Switch to HR Portal' : 'Switch to Admin Portal')}
          </button>
        )}

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-white font-semibold bg-red-600 hover:bg-red-700 rounded-[var(--radius-sm)] transition-colors border border-red-500/40 text-sm"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {sidebarOpen && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
