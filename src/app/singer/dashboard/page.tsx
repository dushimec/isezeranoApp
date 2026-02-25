'use client';

import { useAuth } from '@/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CalendarCheck, Megaphone, ShieldAlert, CheckCircle, XCircle, Bell, ArrowRight, Clock, TrendingUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Announcement } from '@/lib/types';
import { t } from "@/utils/i18n";
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

type DashboardEvent = {
  id: string;
  title: string;
  date: string;
  type: 'REHEARSAL' | 'SERVICE';
};

type DashboardData = {
  upcomingEvents?: DashboardEvent[];
  recentAnnouncements?: Announcement[];
  notifications?: any[];
  attendanceSummary?: {status: string, _count: { status: number }}[];
  punishmentStatus?: {
      consecutiveAbsences: number;
      absenceThreshold: number;
      latenessCount: number;
      lateWarningThreshold: number;
      latePunishmentThreshold: number;
  };
}

function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend,
  colorClass = "text-primary"
}: { 
  title: string; 
  value: string | React.ReactNode; 
  description?: string; 
  icon: React.ElementType;
  trend?: 'up' | 'down' | 'neutral';
  colorClass?: string;
}) {
  return (
    <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-muted">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-full bg-muted/50 ${colorClass} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{description}</p>
        )}
      </CardContent>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary/50 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </Card>
  );
}

function EventCard({ event, index }: { event: DashboardEvent; index: number }) {
  const isRehearsal = event.type === 'REHEARSAL';
  
  return (
    <div 
      className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-muted/50 to-muted/30 hover:from-muted/70 hover:to-muted/50 transition-all duration-300 border border-muted/50 hover:border-muted group"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-full ${isRehearsal ? 'bg-blue-500/10 text-blue-500' : 'bg-purple-500/10 text-purple-500'} group-hover:scale-110 transition-transform duration-300`}>
          <CalendarCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold text-sm md:text-base truncate max-w-[150px] md:max-w-none">{event.title}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {format(new Date(event.date), 'MMM d, h:mm a')}
          </p>
        </div>
      </div>
      <Badge variant={isRehearsal ? 'secondary' : 'default'} className="hidden sm:flex">
        {isRehearsal ? t('eventForm.rehearsal') : t('eventForm.service')}
      </Badge>
    </div>
  );
}

function NotificationCard({ notification, index }: { notification: any; index: number }) {
  return (
    <div 
      className="p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-200 border-l-2 border-primary/50 hover:border-primary"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start gap-3">
        <Bell className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm truncate">{notification.title}</p>
          <p className="text-xs text-muted-foreground line-clamp-1">{notification.message}</p>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function SingerDashboardPage() {
  const { user, token, loading: authLoading } = useAuth();
  const [data, setData] = useState<DashboardData>({});
  const [dataLoading, setDataLoading] = useState(true);
  const { toast } = useToast();
  
  useEffect(() => {
    if (!user || !token) return;

    const fetchData = async () => {
        setDataLoading(true);
        try {
            const response = await fetch('/api/singer/dashboard', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch dashboard data');
            }
            const dashboardData = await response.json();
            setData(dashboardData);
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: t('common.error'),
                description: error.message
            });
        } finally {
            setDataLoading(false);
        }
    };
    fetchData();
  }, [user, token, toast]);

  const nextEvent = data.upcomingEvents?.[0];
  const latestAnnouncement = data.recentAnnouncements?.[0];
  const present = data.attendanceSummary?.find(s => s.status === 'PRESENT')?._count.status || 0;
  const late = data.attendanceSummary?.find(s => s.status === 'LATE')?._count.status || 0;
  const absent = data.attendanceSummary?.find(s => s.status === 'ABSENT')?._count.status || 0;
  const total = present + late + absent;
  const attendancePercentage = total > 0 ? ((present + late) / total) * 100 : 0;
  const unreadNotifications = data.notifications?.length || 0;

  const getAttendanceProgressColor = () => {
    if (attendancePercentage >= 80) return 'bg-green-500';
    if (attendancePercentage >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPunishmentSeverity = () => {
    const absences = data.punishmentStatus?.consecutiveAbsences || 0;
    const lateness = data.punishmentStatus?.latenessCount || 0;
    const absenceThreshold = data.punishmentStatus?.absenceThreshold || 4;
    const lateWarning = data.punishmentStatus?.lateWarningThreshold || 3;
    
    if (absences >= absenceThreshold || lateness >= absenceThreshold) return 'critical';
    if (absences >= absenceThreshold - 1 || lateness >= lateWarning) return 'warning';
    return 'normal';
  };

  if (authLoading || dataLoading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  const punishmentSeverity = getPunishmentSeverity();

  return (
    <div className="flex flex-col gap-4 sm:gap-6 p-3 sm:p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
            <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold font-headline bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    {t("dashboardPage.title")}
                </h1>
                <p className="text-muted-foreground text-sm sm:text-base">
                    {t("dashboardPage.welcome").replace("{name}", user?.firstName || "")}
                </p>
            </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Next Event */}
            <StatCard
                title={t('dashboardPage.singer.nextEvent')}
                value={<span className="truncate">{nextEvent?.title || t('dashboardPage.singer.noUpcomingEvents')}</span>}
                description={nextEvent ? format(new Date(nextEvent.date), 'MMM d, p') : t('dashboardPage.singer.checkBackLater')}
                icon={CalendarCheck}
                colorClass="text-blue-500"
            />

            {/* Latest Announcement */}
            <StatCard
                title={t('dashboardPage.singer.latestAnnouncement')}
                value={<span className="truncate">{latestAnnouncement?.title || t('dashboardPage.singer.noNewAnnouncements')}</span>}
                description={latestAnnouncement ? format(new Date(latestAnnouncement.createdAt), 'MMM d') : ''}
                icon={Megaphone}
                colorClass="text-purple-500"
            />

            {/* Attendance */}
            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-muted">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboardPage.singer.yourAttendance')}</CardTitle>
                    <div className="p-2 rounded-full bg-green-500/10 text-green-500 group-hover:scale-110 transition-transform duration-300">
                        <TrendingUp className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold tracking-tight">{attendancePercentage.toFixed(0)}%</div>
                    <div className="mt-3 space-y-2">
                        <Progress value={attendancePercentage} className={`h-2 ${getAttendanceProgressColor()}`} />
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3 text-green-500" />{present}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-yellow-500" />{late}</span>
                            <span className="flex items-center gap-1"><XCircle className="h-3 w-3 text-red-500" />{absent}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Punishment Status */}
            <Card className={`relative overflow-hidden group hover:shadow-lg transition-all duration-300 ${
                punishmentSeverity === 'critical' ? 'border-red-500/50 bg-red-500/5' :
                punishmentSeverity === 'warning' ? 'border-yellow-500/50 bg-yellow-500/5' : 'border-muted'
            }`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboardPage.singer.punishmentStatus')}</CardTitle>
                    <div className={`p-2 rounded-full group-hover:scale-110 transition-transform duration-300 ${
                        punishmentSeverity === 'critical' ? 'bg-red-500/10 text-red-500' :
                        punishmentSeverity === 'warning' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-muted/50 text-muted-foreground'
                    }`}>
                        <ShieldAlert className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-lg font-bold">
                        {t('dashboardPage.singer.absences', { count: data.punishmentStatus?.consecutiveAbsences || 0, total: data.punishmentStatus?.absenceThreshold || 0})}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                        {t('dashboardPage.singer.lateness', { 
                            count: data.punishmentStatus?.latenessCount || 0, 
                            warning: data.punishmentStatus?.lateWarningThreshold || 0, 
                            punishment: data.punishmentStatus?.latePunishmentThreshold || 0
                        })}
                    </p>
                    {punishmentSeverity !== 'normal' && (
                        <Badge variant={punishmentSeverity === 'critical' ? 'destructive' : 'default'} className="mt-2">
                            {punishmentSeverity === 'critical' ? 'Critical' : 'Warning'}
                        </Badge>
                    )}
                </CardContent>
            </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
            {/* Upcoming Events */}
            <Card className="lg:col-span-2 overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                    <div>
                        <CardTitle className="text-lg">{t('schedulePage.upcomingEvents')}</CardTitle>
                        <CardDescription>{t('schedulePage.description')}</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" asChild className="gap-1">
                        <Link href="/dashboard/schedule">
                            {t('common.view')}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {data.upcomingEvents && data.upcomingEvents.length > 0 ? (
                        <div className="space-y-3">
                            {data.upcomingEvents.slice(0, 4).map((event, index) => (
                                <EventCard key={event.id} event={event} index={index} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <CalendarCheck className="h-12 w-12 text-muted-foreground/50 mb-3" />
                            <p className="text-muted-foreground">{t('dashboardPage.singer.noUpcomingEvents')}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                    <div>
                        <CardTitle className="text-lg">{t('notificationsPage.title')}</CardTitle>
                        <CardDescription>{unreadNotifications} unread</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/dashboard/notifications">
                            <Bell className="h-4 w-4" />
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {data.notifications && data.notifications.length > 0 ? (
                        <div className="space-y-2">
                            {data.notifications.slice(0, 5).map((notification, index) => (
                                <NotificationCard key={notification.id} notification={notification} index={index} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <Bell className="h-12 w-12 text-muted-foreground/50 mb-3" />
                            <p className="text-muted-foreground text-sm">{t('notificationsPage.noNotifications')}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-center gap-2 hover:bg-green-500/10 hover:border-green-500/50 transition-all duration-300" 
                asChild
            >
                <Link href="/dashboard/my-attendance">
                    <CheckCircle className="h-6 w-6 text-green-500" />
                    <span className="font-medium">{t('myAttendancePage.title')}</span>
                </Link>
            </Button>
            <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-center gap-2 hover:bg-red-500/10 hover:border-red-500/50 transition-all duration-300" 
                asChild
            >
                <Link href="/dashboard/my-claims">
                    <XCircle className="h-6 w-6 text-red-500" />
                    <span className="font-medium">{t('myClaimsPage.title')}</span>
                </Link>
            </Button>
            <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-center gap-2 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all duration-300" 
                asChild
            >
                <Link href="/dashboard/announcements">
                    <Megaphone className="h-6 w-6 text-purple-500" />
                    <span className="font-medium">{t('announcementsPage.title')}</span>
                </Link>
            </Button>
            <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-center gap-2 hover:bg-blue-500/10 hover:border-blue-500/50 transition-all duration-300" 
                asChild
            >
                <Link href="/dashboard/schedule">
                    <CalendarCheck className="h-6 w-6 text-blue-500" />
                    <span className="font-medium">{t('schedule')}</span>
                </Link>
            </Button>
        </div>
    </div>
  );
}
