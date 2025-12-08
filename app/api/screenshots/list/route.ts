import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    
    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('bvn_validation');
    const collection = db.collection('screenshots');

    // Get all screenshots, sorted by most recent first
    const screenshots = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    // Convert MongoDB _id to string
    const formattedScreenshots = screenshots.map((doc) => ({
      id: doc._id.toString(),
      bvn: doc.bvn,
      staffId: doc.staffId,
      transactionType: doc.transactionType,
      timestamp: doc.timestamp,
      createdAt: doc.createdAt,
      hasImage: !!doc.imageData,
    }));

    return NextResponse.json({
      ok: true,
      screenshots: formattedScreenshots,
    });
  } catch (err) {
    console.error('Error fetching screenshots:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch screenshots' },
      { status: 500 }
    );
  }
}
