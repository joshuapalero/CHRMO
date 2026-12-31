interface WelcomeBannerProps {
  user?: {
    name?: string;
    role?: string;
    avatarUrl?: string | null;
  };
}

export default function WelcomeBanner({ user }: WelcomeBannerProps) {
  const date = new Date();
  const formattedDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-4 mb-6 border-b border-[var(--zed-border-subtle)]">
      <h2 className="text-2xl font-semibold text-[var(--zed-text-dark)] tracking-tight">
        Welcome, {user?.name || "Admin"}
      </h2>
      <p className="text-sm text-[var(--zed-text-muted)]">{formattedDate}</p>
    </div>
  );
}
