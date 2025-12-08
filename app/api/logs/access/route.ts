import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { staffId, role, action, timestamp } = body;

    if (!staffId || !action) {
      return NextResponse.json(
        { ok: false, error: 'Missing required data' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('bvn_validation');
    const collection = db.collection('access_logs');

    // Save access log
    const result = await collection.insertOne({
      staffId,
      role,
      action, // 'login', 'view_screenshot', etc.
      timestamp: timestamp || new Date().toISOString(),
      createdAt: new Date(),
    });

    return NextResponse.json({
      ok: true,
      message: 'Log saved successfully',
      id: result.insertedId,
    });
  } catch (err) {
    console.error('Error saving access log:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to save log' },
      { status: 500 }
    );
  }
}
