import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, ChevronDown, ChevronRight, LucideIcon } from 'lucide-react';

export interface NavChild {
  name: string;
  action: string;
  path?: string;
  count?: number;
}

export interface NavItem {
  name: string;
  icon: LucideIcon;
  path?: string;
  action?: string;
  count?: number;
  children?: NavChild[]; 
}

interface SidebarProps {
  sidebarOpen: boolean;
  navItems: NavItem[];
  handleLogout?: () => void;
  onLogout?: () => void;
  onSectionChange?: (section: string) => void;
  portalName?: string;
}

export default function Sidebar({ 
    sidebarOpen, 
    navItems, 
    handleLogout, 
    onLogout,
    onSectionChange, 
    portalName = "Portal"
}: SidebarProps) {
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const location = useLocation();

  const finalLogout = handleLogout || onLogout;

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  const isActive = (action?: string, path?: string) => {
    if (path) {
        return location.pathname === path;
    }
    if (!action) return false;
    
    if (action === 'dashboard') {
        // Generic check for dashboard root, might need adjustment based on route structure
        return location.pathname.endsWith('dashboard') || location.pathname.endsWith('dashboard/');
    }
    return location.pathname.includes(action);
  };

  return (
    <aside 
      className={`saas-sidebar bg-gradient-to-r from-emerald-950 to-green-800 text-white p-4 shadow-[var(--zed-shadow-sm)] mb-6 flex flex-col justify-between transition-all duration-300 z-40 min-h-screen sticky top-0 overflow-y-auto border-r border-white/15 ${sidebarOpen ? 'w-72' : 'w-20'}`}
      style={{
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      } as React.CSSProperties}
    >
      <div className="flex flex-col"> 
        <div className={`border-b border-white/15 flex flex-col items-center justify-center flex-shrink-0 py-8 transition-all duration-300 ${
              sidebarOpen ? 'px-6' : 'px-2'}`}>
            <img src="/Logo.Municipal of Meycuayan.png" alt="Meycauayan Logo" className={`transition-all duration-300 ${sidebarOpen ? 'w-20 h-20' : 'w-12 h-12'} rounded-full flex-shrink-0 shadow-lg ring-2 ring-white/20`}/>
             {sidebarOpen && (<div className="mt-4 text-center transition-all duration-300">
                <h1 className="text-[15px] font-bold leading-snug tracking-tight text-white">{portalName}</h1>
                <p className="text-xs font-medium text-emerald-100 leading-snug mt-1.5">City Human Resources Management Office</p>
              </div>
            )}
        </div>

        <nav className="p-3 flex-1 mt-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const hasChildren = item.children && item.children.length > 0;
            const isOpen = openDropdowns[item.name];
            const active = isActive(item.action, item.path);

            const mainOnClick = () => {
              if (hasChildren) {
                toggleDropdown(item.name);
              } else if (item.action && onSectionChange) {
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
                    {sidebarOpen && item.count !== undefined && item.count > 0 && (
                      <span className="bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-[var(--radius-sm)] min-w-[20px] text-center">
                        {item.count > 99 ? '99+' : item.count}
                      </span>
                    )}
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
                    {sidebarOpen && item.count !== undefined && item.count > 0 && (
                      <span className="bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-[var(--radius-sm)] min-w-[20px] text-center">
                        {item.count > 99 ? '99+' : item.count}
                      </span>
                    )}
                    {sidebarOpen && hasChildren && (
                      isOpen ? <ChevronDown className="w-4 h-4 opacity-80" /> : <ChevronRight className="w-4 h-4 opacity-80" />
                    )}
                  </button>
                )}
                {hasChildren && isOpen && sidebarOpen && (
                  <div className="ml-4 pl-3 mt-1 space-y-0.5 border-l border-white/20">
                    {item.children?.map((child: NavChild) => {
                      const childActive = isActive(child.action, child.path);

                      const childOnClick = () => {
                        if (child.action && onSectionChange) {
                          onSectionChange(child.action);
                        }
                      };

                      return child.path ? (
                        <Link
                          key={child.name}
                          to={child.path}
                          onClick={childOnClick}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] text-sm transition-colors duration-150 ${
                            childActive 
                                ? 'bg-white/20 text-white font-semibold border border-white/20' 
                                : 'text-emerald-50/90 hover:bg-white/10 hover:text-white font-medium border border-transparent'
                            }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${childActive ? 'bg-white' : 'bg-emerald-200/60'}`}></span>
                          <span className="flex-1">{child.name}</span>
                           {child.count !== undefined && child.count > 0 && (
                            <span className="bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-[var(--radius-sm)]">
                              {child.count}
                            </span>
                          )}
                        </Link>
                      ) : (
                        <button
                          key={child.name}
                          onClick={childOnClick}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] text-sm transition-colors duration-150 ${
                            childActive 
                                ? 'bg-white/20 text-white font-semibold border border-white/20' 
                                : 'text-emerald-50/90 hover:bg-white/10 hover:text-white font-medium border border-transparent'
                            }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${childActive ? 'bg-white' : 'bg-emerald-200/60'}`}></span>
                          <span className="flex-1">{child.name}</span>
                          {child.count !== undefined && child.count > 0 && (
                            <span className="bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-[var(--radius-sm)]">
                              {child.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/15 flex-shrink-0 bg-black/15">
        <button
          onClick={finalLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-white font-semibold bg-red-600 hover:bg-red-700 rounded-[var(--radius-sm)] transition-colors border border-red-500/40 text-sm"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {sidebarOpen && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
