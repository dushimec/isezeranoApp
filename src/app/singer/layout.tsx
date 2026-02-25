"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Calendar,
  ClipboardCheck,
  Home,
  LogOut,
  Megaphone,
  Menu,
  ShieldAlert,
  User,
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

export default function SingerLayout({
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
      } else if (user.role !== 'SINGER' && user.role !== 'ADMIN' && user.role !== 'SECRETARY' && user.role !== 'DISCIPLINARIAN') {
        // Only allow singer role for /singer routes
        router.push("/dashboard");
      } else if (user.forcePasswordChange && pathname !== '/dashboard/change-password') {
        router.push('/dashboard/change-password');
      }
    }
  }, [loading, user, router, pathname, isMounted]);

  const handleLogout = async () => {
    logout();
    router.push("/login");
  };

  const singerNavItems = [
    { href: "/singer/dashboard", label: t("dashboard"), icon: Home, exact: false },
    { href: "/singer/announcements", label: t("announcements"), icon: Megaphone, exact: true },
  ];

  const getActiveClasses = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href ? "bg-accent text-accent-foreground" : "text-muted-foreground";
    }
    if (pathname.startsWith(href)) {
      return "bg-accent text-accent-foreground";
    }
    return "text-muted-foreground";
  };

  if (!isMounted || loading || !user) {
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="text-center text-muted-foreground">Loading...</div>
        </div>
    );
  }

  if (user.forcePasswordChange && pathname !== '/dashboard/change-password') {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center text-muted-foreground">Redirecting...</div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Desktop sidebar */}
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link
              href="/singer/dashboard"
              className="flex items-center gap-2 font-semibold"
            >
              <IsezeranoLogo className="h-8 w-8" />
              <span className="font-headline text-lg hidden sm:inline">Isezerano CMS</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {singerNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${getActiveClasses(item.href, item.exact)}`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
              <div className="my-2 border-t" />
              <Link
                href="/dashboard/my-attendance"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${getActiveClasses('/dashboard/my-attendance', false)}`}
              >
                <ClipboardCheck className="h-4 w-4" />
                {t("myAttendance")}
              </Link>
              <Link
                href="/dashboard/my-claims"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${getActiveClasses('/dashboard/my-claims', false)}`}
              >
                <ShieldAlert className="h-4 w-4" />
                {t("myClaims")}
              </Link>
              <Link
                href="/dashboard/schedule"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${getActiveClasses('/dashboard/schedule', false)}`}
              >
                <Calendar className="h-4 w-4" />
                {t("schedule")}
              </Link>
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
                  href="/singer/dashboard"
                  className="flex items-center gap-2 text-lg font-semibold mb-3"
                >
                  <IsezeranoLogo className="h-8 w-8" />
                  <span>Isezerano CMS</span>
                </Link>
                {singerNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-3 hover:text-foreground ${getActiveClasses(item.href, item.exact)}`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
                <div className="my-2 border-t" />
                <Link
                  href="/dashboard/my-attendance"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-3 hover:text-foreground"
                >
                  <ClipboardCheck className="h-5 w-5" />
                  {t("myAttendance")}
                </Link>
                <Link
                  href="/dashboard/my-claims"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-3 hover:text-foreground"
                >
                  <ShieldAlert className="h-5 w-5" />
                  {t("myClaims")}
                </Link>
                <Link
                  href="/dashboard/schedule"
                  className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-3 hover:text-foreground"
                >
                  <Calendar className="h-5 w-5" />
                  {t("schedule")}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
          {/* Mobile title */}
          <Link href="/singer/dashboard" className="flex items-center gap-2 font-semibold md:hidden">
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
                  <span>{t("profile")}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                 <Link href="/dashboard/notifications" className="cursor-pointer">
                    <Bell className="mr-2 h-4 w-4" />
                    <span>{t("notifications")}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>{t("logout")}</span>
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
