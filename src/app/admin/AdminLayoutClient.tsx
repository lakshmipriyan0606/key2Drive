"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LayoutDashboard,
  CalendarCheck,
  MessageSquare,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Layers,
  BookOpen,
  Globe,
  FileEdit,
  ChevronDown,
  ShieldCheck,
  User,
} from "lucide-react";
import BrandLogo from "@/components/ui/BrandLogo";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions?: {
    role: string;
    canViewAdmin: boolean;
    canAccessCms: boolean;
    canEditCms: boolean;
    canEditOperations: boolean;
    isSuperAdmin: boolean;
  };
}

interface AdminRoleContextValue {
  user: AdminUser | null;
  accessRole: string;
  isSuperAdmin: boolean;
  isReadOnly: boolean;
}

const AdminRoleContext = createContext<AdminRoleContextValue>({
  user: null,
  accessRole: "ADMIN",
  isSuperAdmin: false,
  isReadOnly: false,
});

export function useAdminRole() {
  return useContext(AdminRoleContext);
}

const CMS_PATHS = ["/admin/cms", "/admin/services", "/admin/blogs", "/admin/seo", "/admin/pricing"];

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [cmsDropdownOpen, setCmsDropdownOpen] = useState<boolean>(true);

  const isCmsRoute = CMS_PATHS.some((p) => pathname?.startsWith(p));

  useEffect(() => {
    if (isCmsRoute) {
      setCmsDropdownOpen(true);
    }
  }, [isCmsRoute]);

  const isLoginPage =
    pathname === "/admin/login" ||
    pathname?.startsWith("/admin/login") ||
    (typeof window !== "undefined" && window.location.pathname.startsWith("/admin/login"));

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/auth/me");
        if (!res.ok) {
          document.cookie = "k2d_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          document.cookie = "key2drive_admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          const redirectParam =
            pathname && pathname !== "/admin" ? `?redirect=${encodeURIComponent(pathname)}` : "";
          window.location.replace(`/admin/login${redirectParam}`);
          return;
        }
        const data = await res.json();
        if (data.success && data.authenticated !== false && data.user) {
          const isSuper =
            data.user.role === "SUPER_ADMIN" || data.user.permissions?.isSuperAdmin === true;
          if (!isSuper && CMS_PATHS.some((p) => pathname?.startsWith(p))) {
            window.location.replace("/admin");
            return;
          }
          setUser(data.user);
        } else {
          document.cookie = "k2d_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          document.cookie = "key2drive_admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          const redirectParam =
            pathname && pathname !== "/admin" ? `?redirect=${encodeURIComponent(pathname)}` : "";
          window.location.replace(`/admin/login${redirectParam}`);
        }
      } catch {
        document.cookie = "k2d_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        document.cookie = "key2drive_admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        const redirectParam =
          pathname && pathname !== "/admin" ? `?redirect=${encodeURIComponent(pathname)}` : "";
        window.location.replace(`/admin/login${redirectParam}`);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      document.cookie = "k2d_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "key2drive_admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      toast.success("Signed out successfully.");
      window.location.href = "/admin/login";
    } catch {
      window.location.href = "/admin/login";
    }
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-brand-warm-bg flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-10 h-10 rounded-full border-4 border-brand-orange border-t-transparent animate-spin" />
          <span className="text-sm font-bold text-brand-navy">Verifying Admin Session…</span>
          <p className="text-xs text-secondary-text">Redirecting to administrator login…</p>
          <a
            href="/admin/login"
            onClick={() => {
              document.cookie = "k2d_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
              document.cookie = "key2drive_admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
          >
            Go to Admin Login
          </a>
        </div>
      </div>
    );
  }

  const isSuperAdmin = user.role === "SUPER_ADMIN" || user.permissions?.isSuperAdmin === true;
  const isReadOnly = false;

  if (!isSuperAdmin && isCmsRoute) {
    return null;
  }

  const operationsNav = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
    { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  ];

  const cmsDropdownItems = [
    { label: "Page Content CMS", href: "/admin/cms", icon: FileEdit },
    { label: "Services CMS", href: "/admin/services", icon: Layers },
    { label: "Blogs CMS", href: "/admin/blogs", icon: BookOpen },
    { label: "SEO & Sitemap", href: "/admin/seo", icon: Globe },
  ];

  return (
    <AdminRoleContext.Provider
      value={{
        user,
        accessRole: user.role,
        isSuperAdmin,
        isReadOnly,
      }}
    >
      <div className="min-h-screen bg-brand-warm-bg flex flex-col md:flex-row">
        {/* Mobile Topbar */}
        <div className="md:hidden bg-brand-navy text-white px-4 py-3 flex items-center justify-between border-b border-brand-navy-deep sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <BrandLogo variant="white" size="sm" href="/admin" />
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${isSuperAdmin
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                : "bg-white/10 text-white/80 border border-white/15"
                }`}
            >
              {isSuperAdmin ? "Super Admin" : "Admin"}
            </span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg text-secondary-text hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Sidebar Navigation */}
        <aside
          className={`${mobileMenuOpen ? "block" : "hidden"
            } md:flex w-full md:w-64 bg-brand-navy text-white flex-shrink-0 flex-col justify-between border-r border-brand-navy-deep z-20 md:min-h-screen`}
        >
          <div>
            {/* Brand header */}
            <div className="p-5 border-b border-white/10 hidden md:flex items-center justify-between gap-2">
              <BrandLogo variant="white" size="md" href="/admin" />
            </div>

            {/* Active Role Profile Pill */}
            <div className="mx-3 mt-3 p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-white truncate">{user.name}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${isSuperAdmin
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                    : "bg-white/10 text-white/80 border border-white/15"
                    }`}
                >
                  {isSuperAdmin ? (
                    <ShieldCheck className="w-3 h-3" />
                  ) : (
                    <User className="w-3 h-3" />
                  )}
                  <span>{isSuperAdmin ? "Super Admin" : "Admin"}</span>
                </span>
              </div>
              <div className="text-[10px] text-white/55 truncate">{user.email}</div>
            </div>

            {/* Navigation Links */}
            <nav className="p-3 space-y-4" aria-label="Admin Sidebar Navigation">
              {/* Operations Group */}
              <div className="space-y-1">
                <div className="px-3.5 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-white/40">
                  Operations
                </div>
                {operationsNav.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${isActive
                        ? "bg-brand-orange text-white shadow-sm"
                        : "text-white/75 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Website CMS Collapsible Dropdown (Super Admin Only) */}
              {isSuperAdmin && (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setCmsDropdownOpen((prev) => !prev)}
                    aria-expanded={cmsDropdownOpen}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${isCmsRoute
                      ? "bg-white/10 text-white border border-white/15"
                      : "text-white/85 hover:bg-white/5 hover:text-white"
                      }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <FileEdit className="w-4 h-4 text-brand-orange shrink-0" />
                      <span>Website CMS</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/60 transition-transform duration-200 ${cmsDropdownOpen ? "rotate-180 text-brand-orange" : ""
                        }`}
                    />
                  </button>

                  {cmsDropdownOpen && (
                    <div className="pl-3 ml-3 border-l border-white/15 space-y-1 pt-1">
                      {cmsDropdownItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname.startsWith(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${isActive
                              ? "bg-brand-orange text-white shadow-sm"
                              : "text-white/70 hover:bg-white/5 hover:text-white"
                              }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-white/10 space-y-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Public Website</span>
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </AdminRoleContext.Provider>
  );
}
