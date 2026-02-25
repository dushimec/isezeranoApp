"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart,
  Bell,
  Calendar,
  ClipboardCheck,
  Home,
  LogOut,
  Megaphone,
  Menu,
  ShieldAlert,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import Image from "next/image";
import { IsezeranoLogo } from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";
import { t } from "../../utils/i18n";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (isMounted && !loading) {
      if (!user) {
        router.push("/login");
      } else if (user.forcePasswordChange && pathname !== '/dashboard/change-password') {
        router.push('/dashboard/change-password');
      }
    }
  }, [loading, user, router, pathname, isMounted]);

  const handleLogout = async () => {
    logout();
    router.push("/login");
  };

  const allNavItems = [
    { href: "/dashboard", label: t("dashboard"), icon: Home, roles: ['ADMIN', 'SECRETARY', 'DISCIPLINARIAN', 'SINGER'] },
    { href: "/dashboard/announcements", label: t("announcements"), icon: Megaphone, roles: ['ADMIN', 'SECRETARY', 'SINGER'] },
    { href: "/dashboard/schedule", label: t("schedule"), icon: Calendar, roles: ['ADMIN', 'SECRETARY', 'DISCIPLINARIAN', 'SINGER'] },
    { href: "/dashboard/attendance", label: t("attendance"), icon: ClipboardCheck, roles: ['ADMIN', 'DISCIPLINARIAN'] },
    { href: "/dashboard/claims", label: t("claims"), icon: ShieldAlert, roles: ['ADMIN', 'DISCIPLINARIAN'] },
    { href: "/dashboard/my-attendance", label: t("myAttendance"), icon: ClipboardCheck, roles: ['SINGER'] },
    { href: "/dashboard/my-claims", label: t("myClaims"), icon: ShieldAlert, roles: ['SINGER'] },
    { href: "/dashboard/reports", label: t("reports"), icon: BarChart, roles: ['ADMIN', 'SECRETARY'] },
    { href: "/dashboard/users", label: t("users"), icon: Users, roles: ['ADMIN'] },
  ];

  const navItems = allNavItems.filter(item => user?.role && item.roles.includes(user.role));

  if (!isMounted || loading || !user) {
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="loader text-center">Loading...</div>
        </div>
    );
  }

  if (user.forcePasswordChange && pathname !== '/dashboard/change-password') {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="loader text-center">Redirecting...</div>
      </div>
    );
  }

  const getActiveClasses = (href: string) => {
    if (href === "/dashboard" && pathname !== "/dashboard") {
      return "text-muted-foreground";
    }
    if (pathname.startsWith(href)) {
      return "bg-accent text-accent-foreground";
    }
    return "text-muted-foreground";
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Desktop sidebar */}
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-semibold"
            >
              <IsezeranoLogo className="h-8 w-8" />
              <span className="font-headline text-lg hidden sm:inline">Isezerano CMS</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${getActiveClasses(item.href)}`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col min-w-0">
        <header className="flex h-14 items-center gap-2 md:gap-4 border-b bg-muted/40 px-2 md:px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col w-full max-w-[280px] sm:max-w-[320px]">
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation Menu</SheetTitle>
                <SheetDescription>
                  A list of links to navigate the dashboard.
                </SheetDescription>
              </SheetHeader>
              <nav className="grid gap-1 text-base font-medium">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 text-lg font-semibold mb-3"
                >
                  <IsezeranoLogo className="h-8 w-8" />
                  <span>Isezerano CMS</span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-3 hover:text-foreground ${getActiveClasses(item.href)}`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          {/* Mobile title */}
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold md:hidden">
            <IsezeranoLogo className="h-6 w-6" />
            <span className="font-headline text-sm">Isezerano</span>
          </Link>
          <div className="w-full flex-1" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full h-9 w-9">
                <Image
                  src={user?.profileImage || '/placeholder-avatar.svg'}
                  width={36}
                  height={36}
                  alt="User avatar"
                  className="rounded-full object-cover"
                  data-ai-hint="person portrait"
                />
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.role}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile" className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                 <Link href="/dashboard/notifications" className="cursor-pointer">
                    <Bell className="mr-2 h-4 w-4" />
                    <span>Notifications</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-3 md:p-4 lg:gap-6 lg:p-6 bg-background overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
