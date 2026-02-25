'use client';

import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BarChart, Users, Megaphone, CalendarCheck, CheckCircle, XCircle, Clock, ShieldAlert, TrendingUp, UserCheck, UserX, AlertTriangle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Announcement } from '@/lib/types';
import { t } from "@/utils/i18n";
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

// Define a unified event type for the dashboard
type DashboardEvent = {
  id: string;
  title: string;
  date: string;
  type: 'REHEARSAL' | 'SERVICE';
};

type DashboardData = {
    totalUsers?: number;
    userCounts?: Record<Role, number>;
    upcomingEvents?: DashboardEvent[];
    recentAnnouncements?: Announcement[];
    attendanceSummary?: {status: string, _count: { status: number }}[];
    notifications?: any[];
    totalSingers?: number;
    sectionName?: string;
    memberCount?: number;
    punishmentStatus?: {
        consecutiveAbsences: number;
        absenceThreshold: number;
        latenessCount: number;
        lateWarningThreshold: number;
        latePunishmentThreshold: number;
    };
}

// Reusable Stat Card Component
function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  color = "default",
  href
}: { 
  title: string; 
  value: string | number; 
  description?: string; 
  icon: React.ElementType;
  color?: "default" | "green" | "red" | "yellow" | "blue" | "purple";
  href?: string;
}) {
  const colorClasses = {
    default: "text-muted-foreground",
    green: "text-green-500 bg-green-500/10",
    red: "text-red-500 bg-red-500/10",
    yellow: "text-yellow-500 bg-yellow-500/10",
    blue: "text-blue-500 bg-blue-500/10",
    purple: "text-purple-500 bg-purple-500/10",
  };

  const cardContent = (
    <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-muted">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-full ${colorClasses[color]} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
      <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
        color === 'green' ? 'from-green-500/50 to-green-500/0' :
        color === 'red' ? 'from-red-500/50 to-red-500/0' :
        color === 'yellow' ? 'from-yellow-500/50 to-yellow-500/0' :
        color === 'blue' ? 'from-blue-500/50 to-blue-500/0' :
        color === 'purple' ? 'from-purple-500/50 to-purple-500/0' :
        'from-primary/50 to-primary/0'
      }`} />
    </Card>
  );

  return href ? <Link href={href}>{cardContent}</Link> : cardContent;
}

const AdminDashboard = ({ data }: { data: DashboardData }) => (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
    <StatCard
      title={t("dashboardPage.admin.totalUsers")}
      value={data.totalUsers || 0}
      description={t("dashboardPage.admin.totalUsersDesc")}
      icon={Users}
      color="blue"
    />
    <StatCard
      title={t("dashboardPage.admin.singers")}
      value={data.userCounts?.SINGER || 0}
      description={t("dashboardPage.admin.singersDesc")}
      icon={UserCheck}
      color="green"
    />
    <StatCard
      title={t("dashboardPage.admin.upcomingEvents")}
      value={data.upcomingEvents?.length || 0}
      description={t("dashboardPage.admin.upcomingEventsDesc")}
      icon={CalendarCheck}
      color="purple"
    />
    <StatCard
      title={t("dashboardPage.admin.recentAnnouncements")}
      value={data.recentAnnouncements?.length || 0}
      description={t("dashboardPage.admin.recentAnnouncementsDesc")}
      icon={Megaphone}
      color="yellow"
    />
  </div>
);

const SecretaryDashboard = ({ data }: { data: DashboardData }) => {
    const present = data.attendanceSummary?.find(s => s.status === 'PRESENT')?._count.status || 0;
    const total = data.attendanceSummary?.reduce((acc, s) => acc + s._count.status, 0) || 0;
    
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
                title={t('dashboardPage.secretary.upcomingEvents')}
                value={data.upcomingEvents?.length || 0}
                description={t('dashboardPage.secretary.upcomingEventsDesc')}
                icon={CalendarCheck}
                color="blue"
            />
            <StatCard
                title={t('dashboardPage.secretary.presentMembers')}
                value={present}
                description={`${t('dashboardPage.secretary.presentMembersDesc')}`}
                icon={CheckCircle}
                color="green"
            />
            <StatCard
                title={t('dashboardPage.secretary.announcements')}
                value={data.recentAnnouncements?.length || 0}
                description={t('dashboardPage.secretary.announcementsDesc')}
                icon={Megaphone}
                color="purple"
            />
            <StatCard
                title={t('dashboardPage.secretary.manageSingers')}
                value={data.totalSingers || 0}
                description={t('dashboardPage.secretary.manageSingersDesc')}
                icon={Users}
                color="yellow"
                href="/dashboard/users"
            />
        </div>
    )
}

const DisciplinarianDashboard = ({ data }: { data: DashboardData }) => {
    const present = data.attendanceSummary?.find(s => s.status === 'PRESENT')?._count.status || 0;
    const late = data.attendanceSummary?.find(s => s.status === 'LATE')?._count.status || 0;
    const absent = data.attendanceSummary?.find(s => s.status === 'ABSENT')?._count.status || 0;
    const total = present + late + absent;
    const avgAttendance = total > 0 ? ((present + late) / total) * 100 : 0;

    return (
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="relative overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium">{t('dashboardPage.disciplinarian.avgAttendance')}</CardTitle>
                    <div className="p-2 rounded-full bg-blue-500/10 text-blue-500">
                        <TrendingUp className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{avgAttendance.toFixed(0)}%</div>
                    <Progress value={avgAttendance} className="h-2 mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">{t('dashboardPage.disciplinarian.avgAttendanceDesc')}</p>
                </CardContent>
            </Card>
            <StatCard
                title={t('dashboardPage.disciplinarian.totalPresent')}
                value={present}
                description={t('dashboardPage.disciplinarian.totalPresentDesc')}
                icon={CheckCircle}
                color="green"
            />
            <StatCard
                title={t('dashboardPage.disciplinarian.totalLate')}
                value={late}
                description={t('dashboardPage.disciplinarian.totalLateDesc')}
                icon={Clock}
                color="yellow"
            />
            <StatCard
                title={t('dashboardPage.disciplinarian.totalAbsent')}
                value={absent}
                description={t('dashboardPage.disciplinarian.totalAbsentDesc')}
                icon={XCircle}
                color="red"
            />
        </div>
    )
}

const SectionLeaderDashboard = ({ data }: { data: DashboardData }) => (
    <div className="grid gap-4 md:grid-cols-3">
        <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-500" />
                    {t('dashboardPage.sectionLeader.section')}: {data.sectionName}
                </CardTitle>
                <CardDescription>{t('dashboardPage.sectionLeader.sectionDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{data.memberCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">{t('dashboardPage.sectionLeader.membersDesc')}</p>
            </CardContent>
        </Card>
        <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarCheck className="h-5 w-5 text-purple-500" />
                    {t('dashboardPage.sectionLeader.upcomingEvents')}
                </CardTitle>
                <CardDescription>{t('dashboardPage.sectionLeader.upcomingEventsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{data.upcomingEvents?.length || 0}</div>
            </CardContent>
        </Card>
        <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Megaphone className="h-5 w-5 text-yellow-500" />
                    {t('dashboardPage.sectionLeader.recentAnnouncements')}
                </CardTitle>
                <CardDescription>{t('dashboardPage.sectionLeader.recentAnnouncementsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{data.recentAnnouncements?.length || 0}</div>
            </CardContent>
        </Card>
    </div>
);

const SingerDashboard = ({ data }: { data: DashboardData }) => {
    const nextEvent = data.upcomingEvents?.[0];
    const latestAnnouncement = data.recentAnnouncements?.[0];
    const present = data.attendanceSummary?.find(s => s.status === 'PRESENT')?._count.status || 0;
    const late = data.attendanceSummary?.find(s => s.status === 'LATE')?._count.status || 0;
    const absent = data.attendanceSummary?.find(s => s.status === 'ABSENT')?._count.status || 0;
    const total = present + late + absent;
    const attendancePercentage = total > 0 ? ((present + late) / total) * 100 : 0;
    
    const getAttendanceColor = () => {
        if (attendancePercentage >= 80) return "green";
        if (attendancePercentage >= 60) return "yellow";
        return "red";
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

    const punishmentSeverity = getPunishmentSeverity();
    
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboardPage.singer.nextEvent')}</CardTitle>
                    <div className="p-2 rounded-full bg-blue-500/10 text-blue-500 w-fit mt-2">
                        <CalendarCheck className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-lg font-semibold truncate">{nextEvent?.title || t('dashboardPage.singer.noUpcomingEvents')}</p>
                    <p className="text-sm text-muted-foreground">
                        {nextEvent 
                            ? `${nextEvent.type === 'REHEARSAL' ? t('eventForm.rehearsal') : t('eventForm.service')} - ${format(new Date(nextEvent.date), 'MMM d')}`
                            : t('dashboardPage.singer.checkBackLater')}
                    </p>
                </CardContent>
            </Card>
            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboardPage.singer.latestAnnouncement')}</CardTitle>
                    <div className="p-2 rounded-full bg-purple-500/10 text-purple-500 w-fit mt-2">
                        <Megaphone className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="font-semibold truncate">{latestAnnouncement?.title || t('dashboardPage.singer.noNewAnnouncements')}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{latestAnnouncement?.message}</p>
                </CardContent>
            </Card>
            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">{t('dashboardPage.singer.yourAttendance')}</CardTitle>
                    <div className={`p-2 rounded-full bg-${getAttendanceColor()}-500/10 text-${getAttendanceColor()}-500`}>
                        <TrendingUp className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{attendancePercentage.toFixed(0)}%</div>
                    <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3 text-green-500" />{present}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-yellow-500" />{late}</span>
                        <span className="flex items-center gap-1"><XCircle className="h-3 w-3 text-red-500" />{absent}</span>
                    </div>
                </CardContent>
            </Card>
             <Card className={`relative overflow-hidden group hover:shadow-lg transition-all duration-300 ${
                punishmentSeverity === 'critical' ? 'border-red-500/50 bg-red-500/5' :
                punishmentSeverity === 'warning' ? 'border-yellow-500/50 bg-yellow-500/5' : ''
            }`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">{t('dashboardPage.singer.punishmentStatus')}</CardTitle>
                    <div className={`p-2 rounded-full ${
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
                        {t('dashboardPage.singer.lateness', { count: data.punishmentStatus?.latenessCount || 0, warning: data.punishmentStatus?.lateWarningThreshold || 0, punishment: data.punishmentStatus?.latePunishmentThreshold || 0})}
                    </p>
                    {punishmentSeverity !== 'normal' && (
                        <Badge variant={punishmentSeverity === 'critical' ? 'destructive' : 'secondary'} className="mt-2">
                            {punishmentSeverity === 'critical' ? 'Critical' : 'Warning'}
                        </Badge>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

const API_PATHS: Record<Role, string> = {
    'ADMIN': '/api/admin/dashboard',
    'SECRETARY': '/api/secretary/dashboard',
    'DISCIPLINARIAN': '/api/disciplinarian/dashboard',
    'SECTION_LEADER': '/api/section-leader/dashboard',
    'SINGER': '/api/singer/dashboard',
    'PRESIDENT': '/api/admin/dashboard',
}

export default function DashboardPage() {
  const { user, token, loading } = useAuth();
  const [data, setData] = useState<DashboardData>({});
  const [dataLoading, setDataLoading] = useState(true);
  const { toast } = useToast();
  
  useEffect(() => {
    if (!user || !token) return;

    const fetchData = async () => {
        setDataLoading(true);
        try {
            const apiPath = user.role ? API_PATHS[user.role] : undefined;
            if (!apiPath) {
                throw new Error('Invalid user role for dashboard.');
            }
            const response = await fetch(apiPath,
             {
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

  const renderDashboard = () => {
    if(!user) return null;
    switch (user.role) {
      case 'ADMIN':
        return <AdminDashboard data={data} />;
      case 'SECRETARY':
        return <SecretaryDashboard data={data} />;
      case 'DISCIPLINARIAN':
        return <DisciplinarianDashboard data={data} />;
      case 'SECTION_LEADER':
        return <SectionLeaderDashboard data={data} />;
      case 'SINGER':
        return <SingerDashboard data={data} />;
      default:
        return <p>{t('dashboardPage.default')}</p>;
    }
  };

  if(loading || dataLoading) {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <div className="space-y-2">
                <div className="h-8 w-48 bg-muted rounded animate-pulse" />
                <div className="h-4 w-72 bg-muted rounded animate-pulse" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                        <CardHeader>
                            <div className="h-4 w-24 bg-muted rounded" />
                        </CardHeader>
                        <CardContent>
                            <div className="h-8 w-16 bg-muted rounded" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6 p-3 sm:p-4 md:p-6 lg:p-8">
        <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold font-headline bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                {t("dashboardPage.title")}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">
                {t("dashboardPage.welcome").replace("{name}", user?.firstName || "")}
            </p>
        </div>
        {renderDashboard()}
    </div>
  );
}
