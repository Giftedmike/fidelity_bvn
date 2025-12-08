import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageData, bvn, staffId, transactionType, timestamp } = body;

    if (!imageData || !bvn) {
      return NextResponse.json(
        { ok: false, error: 'Missing required data' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('bvn_validation');
    const collection = db.collection('screenshots');

    // Save screenshot to MongoDB
    const result = await collection.insertOne({
      imageData, // Base64 encoded image
      bvn,
      staffId,
      transactionType,
      timestamp: timestamp || new Date().toISOString(),
      createdAt: new Date(),
    });

    return NextResponse.json({
      ok: true,
      message: 'Screenshot saved successfully',
      id: result.insertedId,
    });
  } catch (err) {
    console.error('Error saving screenshot:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to save screenshot' },
      { status: 500 }
    );
  }
}
