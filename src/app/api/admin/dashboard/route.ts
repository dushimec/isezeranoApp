
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/db';
import { Role } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();

    // ===== USER STATISTICS =====
    const userCountsCursor = db.collection('users').aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } }
    ]);
    
    const userCountsArray = await userCountsCursor.toArray();
    const formattedUserCounts = userCountsArray.reduce((acc, count) => {
        acc[count._id as Role] = count.count;
        return acc;
    }, {} as Record<Role, number>);

    const totalUsers = await db.collection('users').countDocuments();
    const activeUsers = await db.collection('users').countDocuments({ isActive: true });
    const inactiveUsers = await db.collection('users').countDocuments({ isActive: false });

    // ===== UPCOMING EVENTS =====
    const upcomingRehearsals = await db.collection('rehearsals').find({ date: { $gte: new Date() } }).sort({ date: 'asc' }).limit(5).toArray();
    const upcomingServices = await db.collection('services').find({ date: { $gte: new Date() } }).sort({ date: 'asc' }).limit(5).toArray();
    
    const upcomingEvents = [...upcomingRehearsals.map(r => ({...r, type: 'REHEARSAL'})), ...upcomingServices.map(s => ({...s, type: 'SERVICE'}))]
        .sort((a,b) => new Date((a as any).date).getTime() - new Date((b as any).date).getTime())
        .slice(0, 5);

    // ===== RECENT ANNOUNCEMENTS =====
    const recentAnnouncements = await db.collection('announcements').find().sort({ createdAt: 'desc' }).limit(5).toArray();

    // ===== ATTENDANCE STATISTICS =====
    const attendanceStats = await db.collection('attendance').aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]).toArray();
    
    const attendanceSummary = attendanceStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    // ===== CLAIMS STATISTICS =====
    const claimsStats = await db.collection('claims').aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]).toArray();
    
    const claimsSummary = claimsStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    // ===== TODAY'S EVENTS =====
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaysRehearsals = await db.collection('rehearsals').find({
      date: { $gte: today.toISOString().split('T')[0], $lt: tomorrow.toISOString().split('T')[0] }
    }).toArray();

    const todaysServices = await db.collection('services').find({
      date: { $gte: today.toISOString().split('T')[0], $lt: tomorrow.toISOString().split('T')[0] }
    }).toArray();

    // ===== QUICK STATS =====
    const totalRehearsals = await db.collection('rehearsals').countDocuments();
    const totalServices = await db.collection('services').countDocuments();
    const totalAnnouncements = await db.collection('announcements').countDocuments();

    return NextResponse.json({
      // User stats
      totalUsers,
      activeUsers,
      inactiveUsers,
      userCounts: formattedUserCounts,
      // Events
      upcomingEvents: upcomingEvents.map(e => ({...e, id: e._id.toHexString()})),
      todaysEvents: {
        rehearsals: todaysRehearsals.map(r => ({...r, id: r._id.toHexString()})),
        services: todaysServices.map(s => ({...s, id: s._id.toHexString()}))
      },
      // Announcements
      recentAnnouncements: recentAnnouncements.map(a => ({...a, id: a._id.toHexString()})),
      totalAnnouncements,
      // Attendance
      attendanceSummary,
      // Claims
      claimsSummary,
      // Quick stats
      totalRehearsals,
      totalServices,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
