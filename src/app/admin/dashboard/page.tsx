'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UserRegistrationForm } from '@/app/dashboard/users/user-registration-form';
import { UserTable } from '@/app/dashboard/users/user-table';
import EventsView from './events-view';
import AnnouncementsView from './announcements-view';
import AttendanceView from './attendance-view';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { t } from '@/utils/i18n';
import { Plus, Users, Calendar, Megaphone, ClipboardCheck } from 'lucide-react';

export default function AdminDashboardPage() {
  const [isCreateUserDialogOpen, setIsCreateUserDialogOpen] = React.useState(false);
  const [users, setUsers] = React.useState<User[]>([]);
  const { token, user, loading } = useAuth();

  const fetchUsers = async () => {
    if (token) {
      const res = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setUsers(data);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleUserCreated = () => {
    setIsCreateUserDialogOpen(false);
    fetchUsers();
  };

  const handleEditUser = (id: string, data: Partial<User>) => {
    console.log('Editing user:', id, data);
  };

  const handleDeleteUser = (user: User) => {
    console.log('Deleting user:', user);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-muted rounded" />
          <div className="h-4 w-72 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <div className="text-center space-y-2">
          <p className="text-muted-foreground">{t('usersPage.authError')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 md:py-6 lg:py-8 max-w-7xl mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold font-headline bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {t('usersPage.title')}
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            {t('usersPage.description')}
          </p>
        </div>
        <Dialog open={isCreateUserDialogOpen} onOpenChange={setIsCreateUserDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto gap-2">
              <Plus className="h-4 w-4" />
              {t('usersPage.registerTitle')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{t('usersPage.registerTitle')}</DialogTitle>
            </DialogHeader>
            <UserRegistrationForm onUserCreated={handleUserCreated} apiPath="/api/admin/users" />
          </DialogContent>
        </Dialog>
      </header>

      <Tabs defaultValue="users" className="w-full">
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <TabsList className="mb-6 min-w-max h-auto p-1 bg-muted/50">
            <TabsTrigger 
              value="users" 
              className="gap-2 px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">{t('users')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="events" 
              className="gap-2 px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">{t('schedule')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="announcements" 
              className="gap-2 px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Megaphone className="h-4 w-4" />
              <span className="hidden sm:inline">{t('announcements')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="attendance" 
              className="gap-2 px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span className="hidden sm:inline">{t('attendance')}</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="users" className="mt-0">
          <div className="p-4 md:p-6 bg-card rounded-xl shadow-sm border">
            <UserTable users={users} currentUser={user} onEdit={handleEditUser} onDelete={handleDeleteUser} />
          </div>
        </TabsContent>
        <TabsContent value="events" className="mt-0">
          <div className="p-4 md:p-6 bg-card rounded-xl shadow-sm border">
            <EventsView />
          </div>
        </TabsContent>
        <TabsContent value="announcements" className="mt-0">
          <div className="p-4 md:p-6 bg-card rounded-xl shadow-sm border">
            <AnnouncementsView />
          </div>
        </TabsContent>
        <TabsContent value="attendance" className="mt-0">
          <div className="p-4 md:p-6 bg-card rounded-xl shadow-sm border">
            <AttendanceView />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
