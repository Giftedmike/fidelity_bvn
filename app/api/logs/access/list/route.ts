import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role');
    const limit = parseInt(searchParams.get('limit') || '100');
    
    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('bvn_validation');
    const collection = db.collection('access_logs');

    // Build filter
    const filter = role ? { role } : {};

    // Get access logs
    const logs = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    const formattedLogs = logs.map((doc) => ({
      id: doc._id.toString(),
      staffId: doc.staffId,
      role: doc.role,
      action: doc.action,
      timestamp: doc.timestamp,
      createdAt: doc.createdAt,
    }));

    return NextResponse.json({
      ok: true,
      logs: formattedLogs,
      count: formattedLogs.length,
    });
  } catch (err) {
    console.error('Error fetching logs:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}
