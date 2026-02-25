'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import Image from 'next/image';
import { t } from '@/utils/i18n';
import { Calendar, Clock, Users, CheckCircle, XCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

type TEvent = {
  id: string;
  title: string;
  date: string;
  type: 'REHEARSAL' | 'SERVICE';
  session?: string;
};

type User = {
    id: string;
    fullName: string;
    profileImage: string | null;
}

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';

export default function AttendancePage() {
  const [events, setEvents] = useState<TEvent[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<TEvent | null>(null);
  const [selectedSession, setSelectedSession] = useState<string | undefined>(undefined);
  const [selectedType, setSelectedType] = useState<'ALL' | 'REHEARSAL' | 'SERVICE'>('ALL');
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { toast } = useToast();
  const { user, token } = useAuth();

  const fetchEvents = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/disciplinarian/events', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setEvents(data);
      if (data.length > 0) {
        setSelectedEvent(data[0]);
        if (data[0].type === 'SERVICE') {
          setSelectedSession('Amateraniro ya 1');
        } else {
          fetchUsers(data[0].id);
        }
      }
    } catch (error) {
      toast({ variant: 'destructive', title: t('common.error'), description: 'Failed to fetch events.' });
    }
  }, [token, toast]);

  const fetchUsers = useCallback(async (eventId?: string, session?: string) => {
     if (!token) return;
    try {
      let url = '/api/disciplinarian/users';
      const params: string[] = [];
      if (eventId) params.push(`eventId=${encodeURIComponent(eventId)}`);
      if (session) params.push(`session=${encodeURIComponent(session)}`);
      if (params.length) url += `?${params.join('&')}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setUsers(data);
      const initialAttendance = data.reduce((acc: Record<string, AttendanceStatus>, user: any) => {
        acc[user.id] = (user.status as AttendanceStatus) || 'PRESENT';
        return acc;
      }, {});
      setAttendance(initialAttendance);
    } catch (error) {
      toast({ variant: 'destructive', title: t('common.error'), description: t('attendancePage.noSingersFound') });
    }
  }, [token, toast]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (!events || events.length === 0) {
      setSelectedEvent(null);
      setSelectedSession(undefined);
      return;
    }
    const filtered = events.filter(e => selectedType === 'ALL' || e.type === selectedType);
    const first = filtered[0] || null;
    setSelectedEvent(first);
    if (first?.type === 'SERVICE') {
      setSelectedSession('Amateraniro ya 1');
    } else {
      setSelectedSession(undefined);
    }
  }, [events, selectedType]);

  useEffect(() => {
    if (selectedEvent) {
      if (selectedEvent.type === 'SERVICE') {
        if (selectedSession) {
          fetchUsers(selectedEvent.id, selectedSession);
        }
      } else {
        fetchUsers(selectedEvent.id);
      }
    }
  }, [selectedEvent, selectedSession, fetchUsers]);

  const handleStatusChange = (userId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [userId]: status }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedEvent || !user) {
        toast({ variant: 'destructive', title: t('common.error'), description: t('attendancePage.noEventSelected') });
        return;
    }
    setIsLoading(true);

    const attendanceData = Object.entries(attendance).map(([userId, status]) => ({ userId, status }));
    
    try {
      const response = await fetch('/api/disciplinarian/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          eventType: selectedEvent.type,
          attendanceData,
          markedById: user.id,
          session: selectedEvent.type === 'SERVICE' ? selectedSession : undefined,
          rehearsalId: selectedEvent.type === 'REHEARSAL' ? selectedEvent.id : undefined,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save attendance');
      }

      toast({ title: t('common.success'), description: t('attendancePage.attendanceSaved') });
    } catch (error) {
      toast({ variant: 'destructive', title: t('common.error'), description: t('attendancePage.attendanceSaveFailed') });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredEvents = events.filter(e => selectedType === 'ALL' || e.type === selectedType);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT': return 'text-green-600 bg-green-50';
      case 'LATE': return 'text-yellow-600 bg-yellow-50';
      case 'ABSENT': return 'text-red-600 bg-red-50';
      default: return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PRESENT': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'LATE': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'ABSENT': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return null;
    }
  };

  const presentCount = Object.values(attendance).filter(s => s === 'PRESENT').length;
  const lateCount = Object.values(attendance).filter(s => s === 'LATE').length;
  const absentCount = Object.values(attendance).filter(s => s === 'ABSENT').length;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">{t('attendancePage.title')}</h1>
            <p className="text-muted-foreground text-sm">{t('attendancePage.description')}</p>
          </div>
        </div>
        <Button 
          onClick={handleSaveAttendance} 
          disabled={isLoading || !selectedEvent}
          className="gap-2"
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {t('attendancePage.saving')}
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4" />
              {t('attendancePage.saveAttendance')}
            </>
          )}
        </Button>
      </div>

      {/* Event Selection Card */}
      <Card className="border-2">
        <CardHeader 
          className="cursor-pointer flex flex-row items-center justify-between pb-2"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg">{t('attendancePage.selectEvent')}</CardTitle>
              <CardDescription>
                {selectedEvent 
                  ? `${selectedEvent.title} - ${format(new Date(selectedEvent.date), 'PPP')}`
                  : t('attendancePage.noEventSelected')
                }
              </CardDescription>
            </div>
          </div>
          {isCollapsed ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
        </CardHeader>
        {!isCollapsed && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Event Type */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t('attendancePage.selectEventType')}</Label>
                <Select value={selectedType} onValueChange={(v) => setSelectedType(v as 'ALL' | 'REHEARSAL' | 'SERVICE')}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('attendancePage.selectEventType')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">{t('attendancePage.allEvents')}</SelectItem>
                    <SelectItem value="REHEARSAL">{t('attendancePage.rehearsal')}</SelectItem>
                    <SelectItem value="SERVICE">{t('attendancePage.service')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Event Selection */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t('attendancePage.selectEvent')}</Label>
                <Select 
                  value={selectedEvent?.id} 
                  onValueChange={(eventId) => {
                    const event = events.find(e => e.id === eventId) || null;
                    setSelectedEvent(event);
                    if (event?.type === 'SERVICE') {
                      setSelectedSession('Amateraniro ya 1');
                    } else {
                      setSelectedSession(undefined);
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('attendancePage.selectEvent')} />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {filteredEvents.map(event => (
                      <SelectItem key={event.id} value={event.id}>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-xs rounded-full ${
                            event.type === 'REHEARSAL' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {event.type === 'REHEARSAL' ? t('attendancePage.rehearsal') : t('attendancePage.service')}
                          </span>
                          <span>{event.title}</span>
                          <span className="text-muted-foreground text-sm">- {format(new Date(event.date), 'MMM d, yyyy')}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Session Selection (for services) */}
              {selectedEvent?.type === 'SERVICE' && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t('attendancePage.selectSession')}</Label>
                  <Select value={selectedSession} onValueChange={setSelectedSession}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('attendancePage.selectSession')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Amateraniro ya 1">Amateraniro ya 1</SelectItem>
                      <SelectItem value="Amateraniro ya 2">Amateraniro ya 2</SelectItem>
                      <SelectItem value="Amateraniro ya 3">Amateraniro ya 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Event Details Summary */}
            {selectedEvent && (
              <div className="mt-4 p-3 bg-muted/50 rounded-lg flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{format(new Date(selectedEvent.date), 'PPP')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    selectedEvent.type === 'REHEARSAL' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {selectedEvent.type === 'REHEARSAL' ? t('attendancePage.rehearsal') : t('attendancePage.service')}
                  </span>
                </div>
                {selectedEvent.type === 'SERVICE' && selectedSession && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">|</span>
                    <span>{t('attendancePage.session')}: {selectedSession}</span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Attendance Summary */}
      {selectedEvent && users.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-green-50 border-green-200">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700">{t('attendancePage.present')}</p>
                  <p className="text-2xl font-bold text-green-700">{presentCount}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-700">{t('attendancePage.late')}</p>
                  <p className="text-2xl font-bold text-yellow-700">{lateCount}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-red-50 border-red-200">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700">{t('attendancePage.absent')}</p>
                  <p className="text-2xl font-bold text-red-700">{absentCount}</p>
                </div>
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Singer List */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <CardTitle>{t('attendancePage.markAttendance')}</CardTitle>
            </div>
            <span className="text-sm text-muted-foreground">
              {users.length} {t('attendancePage.singer')}{users.length !== 1 ? 's' : ''}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>{t('attendancePage.noSingersFound')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[300px]">{t('attendancePage.singer')}</TableHead>
                  <TableHead>{t('attendancePage.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Image
                          src={user.profileImage || '/placeholder-avatar.svg'}
                          width={40}
                          height={40}
                          alt={user.fullName}
                          className="rounded-full object-cover border-2 border-white shadow-sm"
                          data-ai-hint="person portrait"
                        />
                        <span className="font-medium">{user.fullName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <RadioGroup 
                          className="flex gap-4"
                          value={attendance[user.id]}
                          onValueChange={(value) => handleStatusChange(user.id, value as AttendanceStatus)}
                      >
                          <div className="flex items-center space-x-2">
                              <RadioGroupItem value="PRESENT" id={`present-${user.id}`} className="text-green-600" />
                              <Label htmlFor={`present-${user.id}`} className="flex items-center gap-1.5 cursor-pointer">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <span className={attendance[user.id] === 'PRESENT' ? 'text-green-700 font-medium' : ''}>
                                  {t('attendancePage.present')}
                                </span>
                              </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                              <RadioGroupItem value="LATE" id={`late-${user.id}`} className="text-yellow-600" />
                              <Label htmlFor={`late-${user.id}`} className="flex items-center gap-1.5 cursor-pointer">
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                                <span className={attendance[user.id] === 'LATE' ? 'text-yellow-700 font-medium' : ''}>
                                  {t('attendancePage.late')}
                                </span>
                              </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                              <RadioGroupItem value="ABSENT" id={`absent-${user.id}`} className="text-red-600" />
                              <Label htmlFor={`absent-${user.id}`} className="flex items-center gap-1.5 cursor-pointer">
                                <XCircle className="h-4 w-4 text-red-600" />
                                <span className={attendance[user.id] === 'ABSENT' ? 'text-red-700 font-medium' : ''}>
                                  {t('attendancePage.absent')}
                                </span>
                              </Label>
                          </div>
                      </RadioGroup>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
