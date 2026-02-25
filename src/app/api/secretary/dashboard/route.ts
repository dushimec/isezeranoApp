
import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();

    // ===== ATTENDANCE STATISTICS =====
    const attendanceSummaryCursor = db.collection('attendance').aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const attendanceSummary = await attendanceSummaryCursor.toArray();
    const formattedSummary = attendanceSummary.map(s => ({ status: s._id, _count: { status: s.count } }));

    // ===== UPCOMING EVENTS =====
    const upcomingRehearsals = await db.collection('rehearsals').find({ date: { $gte: new Date() } }).sort({ date: 'asc' }).limit(5).toArray();
    const upcomingServices = await db.collection('services').find({ date: { $gte: new Date() } }).sort({ date: 'asc' }).limit(5).toArray();

    const upcomingEvents = [...upcomingRehearsals.map(r => ({...r, type: 'REHEARSAL'})), ...upcomingServices.map(s => ({...s, type: 'SERVICE'}))]
        .sort((a,b) => new Date((a as any).date).getTime() - new Date((b as any).date).getTime())
        .slice(0, 5);
    
    // ===== RECENT ANNOUNCEMENTS =====
    const recentAnnouncements = await db.collection('announcements').find({}).sort({ createdAt: 'desc' }).limit(5).toArray();
    
    // ===== MEMBER COUNTS =====
    const totalSingers = await db.collection('users').countDocuments({ role: 'SINGER' });
    const totalSectionLeaders = await db.collection('users').countDocuments({ role: 'SECTION_LEADER' });
    const totalMembers = await db.collection('users').countDocuments({ role: { $in: ['SINGER', 'SECTION_LEADER'] } });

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

    // ===== THIS WEEK'S EVENTS =====
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);

    const thisWeekRehearsals = await db.collection('rehearsals').countDocuments({
      date: { $gte: today.toISOString().split('T')[0], $lt: weekFromNow.toISOString().split('T')[0] }
    });

    const thisWeekServices = await db.collection('services').countDocuments({
      date: { $gte: today.toISOString().split('T')[0], $lt: weekFromNow.toISOString().split('T')[0] }
    });

    // ===== REHEARSAL DETAILS =====
    const recentRehearsals = await db.collection('rehearsals').find()
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    // ===== SERVICE DETAILS =====
    const recentServices = await db.collection('services').find()
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    // ===== ATTENDANCE RATE =====
    const totalAttendance = await db.collection('attendance').countDocuments();
    const presentCount = attendanceSummary.find(s => s._id === 'PRESENT')?.count || 0;
    const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

    return NextResponse.json({
      // Attendance
      attendanceSummary: formattedSummary,
      attendanceRate,
      totalAttendance,
      // Events
      upcomingEvents: upcomingEvents.map(e => ({...e, id: e._id.toHexString()})),
      todaysEvents: {
        rehearsals: todaysRehearsals.map(r => ({...r, id: r._id.toHexString()})),
        services: todaysServices.map(s => ({...s, id: s._id.toHexString()}))
      },
      thisWeek: {
        rehearsals: thisWeekRehearsals,
        services: thisWeekServices
      },
      // Announcements
      recentAnnouncements: recentAnnouncements.map(a => ({...a, id: a._id.toHexString()})),
      // Members
      totalSingers,
      totalSectionLeaders,
      totalMembers,
      // Recent items
      recentRehearsals: recentRehearsals.map(r => ({...r, id: r._id.toHexString()})),
      recentServices: recentServices.map(s => ({...s, id: s._id.toHexString()})),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
