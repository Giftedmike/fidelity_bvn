import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid screenshot ID' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db('bvn_validation');
    const collection = db.collection('screenshots');

    // Get the screenshot
    const screenshot = await collection.findOne({ _id: new ObjectId(id) });

    if (!screenshot) {
      return NextResponse.json(
        { ok: false, error: 'Screenshot not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      screenshot: {
        id: screenshot._id.toString(),
        imageData: screenshot.imageData,
        bvn: screenshot.bvn,
        staffId: screenshot.staffId,
        transactionType: screenshot.transactionType,
        timestamp: screenshot.timestamp,
        createdAt: screenshot.createdAt,
      },
    });
  } catch (err) {
    console.error('Error fetching screenshot:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch screenshot' },
      { status: 500 }
    );
  }
}
