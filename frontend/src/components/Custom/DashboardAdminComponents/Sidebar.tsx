import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, ChevronDown, ChevronRight, LucideIcon, ArrowLeftRight } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';

interface NavItem {
  name: string;
  icon?: LucideIcon;
  path?: string;
  action?: string;
  count?: number;
  children?: NavItem[];
}

interface SidebarProps {
  sidebarOpen: boolean;
  navItems: NavItem[];
  handleLogout: () => void;
  onSectionChange?: (section: string) => void;
  userRole?: string;
}

export default function Sidebar({ sidebarOpen, navItems, handleLogout, onSectionChange, userRole }: SidebarProps) {
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
      return location.pathname === '/admin-dashboard' || location.pathname === '/admin-dashboard/';
    }
    return location.pathname.includes(action);
  };

  const handleSwitchToEmployeePortal = (e: React.MouseEvent) => {
    e.preventDefault();
    setPortalView(true);
    queryClient.invalidateQueries();
    navigate('/employee-dashboard');
  };

  return (
    <aside
      className={`saas-sidebar bg-gradient-to-r from-emerald-950 to-green-800 text-white flex flex-col justify-between transition-[width] duration-200 z-40 min-h-screen sticky top-0 overflow-y-auto border-r border-white/10 scrollbar-hide ${
        sidebarOpen ? 'w-64' : 'w-[72px]'
      }`}
    >
      <div className="flex flex-col">
        {/* Compact Brand Header aligned with 64px topbar */}
        <div
          className={`h-16 border-b border-white/10 flex items-center flex-shrink-0 ${
            sidebarOpen ? 'px-4 gap-3' : 'justify-center px-2'
          }`}
        >
          <img
            src="/Logo.Municipal of Meycuayan.png"
            alt="Meycauayan Logo"
            className="w-9 h-9 object-contain shrink-0"
          />
          {sidebarOpen && (
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-white truncate leading-tight">
                {userRole === 'Human Resource' ? 'HR Portal' : 'Admin Portal'}
              </h1>
              <p className="text-xs text-emerald-200/80 truncate leading-tight mt-0.5">
                City of Meycauayan
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="px-3 py-4 flex-1 space-y-1">
          {sidebarOpen && (
            <p className="px-3 mb-2 text-xs font-medium text-emerald-200/80">
              Menu
            </p>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isOpen = openDropdowns[item.name];
            const active = isActive(item.action);

            const mainOnClick = () => {
              if (hasChildren) {
                toggleDropdown(item.name);
              } else if (item.action && onSectionChange) {
                onSectionChange(item.action);
              }
            };

            const MainComponent = (item.path ? Link : 'button') as React.ElementType;

            return (
              <div key={item.name} className="w-full">
                <MainComponent
                  {...(item.path ? { to: item.path } : { type: 'button' })}
                  onClick={mainOnClick}
                  title={!sidebarOpen ? item.name : undefined}
                  className={`w-full flex items-center rounded-[var(--radius-sm)] h-10 text-sm transition-colors duration-150 group relative ${
                    sidebarOpen ? 'gap-3 px-3' : 'justify-center px-0'
                  } ${
                    active && !hasChildren
                      ? 'bg-white/15 text-white font-medium'
                      : 'text-emerald-100/85 hover:bg-white/[0.08] hover:text-white font-normal'
                  }`}
                >
                  {active && !hasChildren && (
                    <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-emerald-300" />
                  )}
                  {Icon && (
                    <Icon
                      strokeWidth={1.75}
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        active && !hasChildren
                          ? 'text-white'
                          : 'text-emerald-200/80 group-hover:text-white'
                      }`}
                    />
                  )}
                  {sidebarOpen && <span className="flex-1 text-left truncate">{item.name}</span>}

                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={
                        sidebarOpen
                          ? 'text-[11px] font-semibold px-1.5 py-0.5 min-w-[20px] rounded-full bg-red-500 text-white text-center leading-none tabular-nums'
                          : 'absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-emerald-950'
                      }
                    >
                      {sidebarOpen ? (item.count > 99 ? '99+' : item.count) : ''}
                    </span>
                  )}

                  {sidebarOpen && hasChildren && (
                    isOpen ? (
                      <ChevronDown className="w-4 h-4 text-emerald-200/70 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-emerald-200/70 shrink-0" />
                    )
                  )}
                </MainComponent>

                {hasChildren && isOpen && sidebarOpen && (
                  <div className="ml-5 pl-3 mt-1 mb-1.5 space-y-0.5 border-l border-white/15">
                    {item.children?.map((child: NavItem) => {
                      const ChildIcon = child.icon;
                      const childActive = isActive(child.action);

                      const childOnClick = () => {
                        if (child.action && onSectionChange) {
                          onSectionChange(child.action);
                        }
                      };

                      const ChildComponent = (child.path ? Link : 'button') as React.ElementType;

                      return (
                        <ChildComponent
                          key={child.name}
                          {...(child.path ? { to: child.path } : { type: 'button' })}
                          onClick={childOnClick}
                          className={`w-full flex items-center gap-2.5 h-9 px-2.5 rounded-[var(--radius-sm)] text-[13.5px] transition-colors duration-150 ${
                            childActive
                              ? 'bg-white/15 text-white font-medium'
                              : 'text-emerald-100/80 hover:bg-white/[0.08] hover:text-white font-normal'
                          }`}
                        >
                          {ChildIcon ? (
                            <ChildIcon strokeWidth={1.75} className="w-4 h-4 shrink-0 opacity-90" />
                          ) : (
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                childActive ? 'bg-emerald-300' : 'bg-emerald-200/50'
                              }`}
                            />
                          )}
                          <span className="truncate">{child.name}</span>
                          {child.count !== undefined && child.count > 0 && (
                            <span className="bg-red-500 text-white text-[11px] font-semibold px-1.5 py-0.5 min-w-[20px] rounded-full ml-auto text-center leading-none tabular-nums">
                              {child.count > 99 ? '99+' : child.count}
                            </span>
                          )}
                        </ChildComponent>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Calm Tonal Footer */}
      <div className="p-3 border-t border-white/10 flex-shrink-0 space-y-1">
        <button
          type="button"
          onClick={handleSwitchToEmployeePortal}
          title={!sidebarOpen ? 'Switch to Employee Portal' : undefined}
          className={`w-full flex items-center h-9 rounded-[var(--radius-sm)] text-sm font-medium text-emerald-100/90 hover:bg-white/10 hover:text-white transition-colors ${
            sidebarOpen ? 'gap-3 px-3' : 'justify-center px-0'
          }`}
        >
          <ArrowLeftRight strokeWidth={1.75} className="w-[18px] h-[18px] shrink-0" />
          {sidebarOpen && <span className="truncate">Employee Portal</span>}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          title={!sidebarOpen ? 'Sign Out' : undefined}
          className={`w-full flex items-center h-9 rounded-[var(--radius-sm)] text-sm font-medium text-emerald-100/85 hover:bg-red-500/20 hover:text-red-100 transition-colors ${
            sidebarOpen ? 'gap-3 px-3' : 'justify-center px-0'
          }`}
        >
          <LogOut strokeWidth={1.75} className="w-[18px] h-[18px] shrink-0" />
          {sidebarOpen && <span className="truncate">Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
