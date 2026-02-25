
'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Event } from '@/lib/types';
import { format } from 'date-fns';

export default function EventsView() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      const fetchEvents = async () => {
        setLoading(true);
        try {
          const response = await fetch('/api/admin/events', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (!response.ok) {
            throw new Error('Failed to fetch events');
          }
          const data = await response.json();
          setEvents(data);
        } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
          setLoading(false);
        }
      };
      fetchEvents();
    }
  }, [token, toast]);

  if (loading) return <div>Loading events...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl md:text-2xl">All Events</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Attendees</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>}
              {!loading && events.length === 0 && <TableRow><TableCell colSpan={5} className="text-center">No events found.</TableCell></TableRow>}
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell>
                    <Badge variant={event.type === 'REHEARSAL' ? 'secondary' : 'default'}>
                      {event.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="hidden sm:inline">{format(new Date(event.date), 'PPP')}</span>
                    <span className="sm:hidden">{format(new Date(event.date), 'P')}</span>
                  </TableCell>
                  <TableCell>
                      <Badge>{event.attendees.length}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
