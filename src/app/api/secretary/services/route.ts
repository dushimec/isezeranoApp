
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/db';
import { getUserIdFromToken } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { UserDocument } from '@/lib/types';

export async function GET(req: NextRequest) {
    try {
        const client = await clientPromise;
        const db = client.db();
        const services = await db.collection('services').find({}).toArray();
        const servicesWithId = services.map(service => {
            const { _id, ...rest } = service;
            return { id: _id.toHexString(), ...rest };
        });
        return NextResponse.json(servicesWithId, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserIdFromToken(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { title, date, time, serviceType, session } = await req.json();

    if (!title || !date || !time) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const singers = await db.collection<UserDocument>('users').find({ role: 'SINGER', isActive: true }).project({ _id: 1 }).toArray();
    const attendeeIds = singers.map(s => s._id);

    const newService = {
        title,
        date: new Date(date),
        time,
        attendees: attendeeIds,
        serviceType,
        session,
        createdById: new ObjectId(userId),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

    const result = await db.collection('services').insertOne(newService);
    const serviceId = result.insertedId;

    // Create notifications for ALL users (all roles)
    const allUsers = await db.collection<UserDocument>('users').find({}).project({ _id: 1 }).toArray();
    const creator = await db.collection<UserDocument>('users').findOne({_id: new ObjectId(userId)});
    
    if (allUsers.length > 0 && creator) {
      const notifications = allUsers.map(user => ({
        userId: user._id,
        serviceId: serviceId,
        title: 'New Service Scheduled',
        message: `A new service has been scheduled: ${title} on ${new Date(date).toLocaleDateString()}`,
        type: 'SCHEDULE',
        senderRole: creator.role,
        isRead: false,
        createdAt: new Date(),
      }));
      await db.collection('notifications').insertMany(notifications);
    }

    const createdService = {
        _id: serviceId,
        ...newService
    }

    return NextResponse.json(createdService, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
