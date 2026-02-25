
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/db';
import { ObjectId } from 'mongodb';

interface Rehearsal {
  _id: ObjectId;
  title: string;
  date: Date;
}

interface Service {
  _id: ObjectId;
  title: string;
  date: Date;
}

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get both upcoming and past events for attendance marking (most recent 50)
    const allRehearsals = await db.collection<Rehearsal>('rehearsals').find({}).sort({ date: -1 }).limit(50).toArray();
    const allServices = await db.collection<Service>('services').find({}).sort({ date: -1 }).limit(50).toArray();
    
    const upcomingEvents = [
        ...allRehearsals.map((r: Rehearsal) => ({id: r._id.toHexString(), title: r.title, date: r.date, type: 'REHEARSAL'})), 
        ...allServices.map((s: Service) => ({id: s._id.toHexString(), title: s.title, date: s.date, type: 'SERVICE'}))
    ].sort((a,b) => b.date.getTime() - a.date.getTime()); // Most recent first

    return NextResponse.json(upcomingEvents);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
