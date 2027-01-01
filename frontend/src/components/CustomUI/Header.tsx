import React, { useCallback, useMemo } from "react";
import { PanelLeftClose, PanelLeftOpen, Search, User as UserIcon } from "lucide-react";
import NotificationMenu from "./NotificationMenu";

export interface HeaderUser {
  name?: string;
  firstName?: string;
  role?: string;
  avatar?: string | null;
  profilePicture?: string | null;
  avatarUrl?: string | null;
}

const getInitials = (name?: string): string => {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

interface AccountButtonProps {
  user: HeaderUser;
  onClick?: () => void;
}

const AccountButton = React.memo<AccountButtonProps>(({ user, onClick }) => {
  const avatarSrc = user.avatar ?? user.profilePicture ?? user.avatarUrl ?? undefined;
  const initials = useMemo(() => getInitials(user?.name), [user?.name]);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go to profile settings"
      className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-[var(--radius-sm)] hover:bg-zinc-100 transition-colors text-left"
    >
      <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 ring-1 ring-zinc-200 bg-emerald-950 text-white flex items-center justify-center">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={`${user.name || "User"} avatar`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : initials ? (
          <span className="text-xs font-semibold tracking-wide">{initials}</span>
        ) : (
          <UserIcon strokeWidth={1.75} className="w-4 h-4" />
        )}
      </div>
      <div className="hidden sm:block leading-tight min-w-0">
        <p className="text-sm font-medium text-zinc-950 truncate max-w-[160px]">
          {user.name || "User"}
        </p>
        <p className="text-xs text-zinc-500 capitalize truncate max-w-[160px] mt-0.5">
          {user.role || "Member"}
        </p>
      </div>
    </button>
  );
});
AccountButton.displayName = "AccountButton";

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const SearchBar = React.memo<SearchBarProps>(({ searchQuery, setSearchQuery }) => {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
    [setSearchQuery]
  );
  return (
    <div className="relative hidden md:block">
      <Search
        strokeWidth={1.75}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none"
      />
      <input
        type="text"
        placeholder="Search..."
        value={searchQuery}
        onChange={handleChange}
        className="h-9 pl-9 pr-3.5 w-60 rounded-[var(--radius-sm)] border border-[var(--zed-border-light)] bg-zinc-50 text-sm text-zinc-950 placeholder:text-zinc-500 transition-colors focus:outline-none focus:bg-white focus:border-[var(--zed-accent)] focus:ring-2 focus:ring-[var(--zed-accent)]/15"
      />
    </div>
  );
});
SearchBar.displayName = "SearchBar";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  user: HeaderUser;
  onProfileClick?: () => void;
  children?: React.ReactNode;
}

export default function Header({
  sidebarOpen,
  setSidebarOpen,
  searchQuery = "",
  setSearchQuery,
  user,
  onProfileClick,
  children,
}: HeaderProps) {
  const toggleSidebar = useCallback(() => setSidebarOpen(!sidebarOpen), [setSidebarOpen, sidebarOpen]);

  return (
    <header className="h-16 bg-white border-b border-[var(--zed-border-subtle)] px-6 flex items-center justify-between gap-4 z-30 shrink-0">
      {/* Left: Sidebar Toggle + Search */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={toggleSidebar}
          className="h-9 w-9 flex items-center justify-center rounded-[var(--radius-sm)] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 transition-colors shrink-0"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? (
            <PanelLeftClose strokeWidth={1.75} className="w-[18px] h-[18px]" />
          ) : (
            <PanelLeftOpen strokeWidth={1.75} className="w-[18px] h-[18px]" />
          )}
        </button>

        {setSearchQuery && <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />}
      </div>

      {/* Middle Widget Section */}
      {children && <div className="flex-1 flex justify-center px-4">{children}</div>}

      {/* Right: Notifications + Unified Account Button */}
      <div className="flex items-center gap-3 shrink-0">
        <NotificationMenu />
        <div className="h-6 w-px bg-zinc-200" />
        <AccountButton user={user || {}} onClick={onProfileClick} />
      </div>
    </header>
  );
}
