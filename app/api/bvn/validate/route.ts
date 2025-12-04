import { NextResponse } from 'next/server';
import seedBVNData from '../../../../lib/seedBVN';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const bvn = String(body.bvn || '').trim();
    const dob = String(body.dateOfBirth || '').trim();

    if (!bvn || !dob) {
      return NextResponse.json({ ok: false, error: 'BVN and date of birth are required' }, { status: 400 });
    }

    // Validate against seed data
    // Convert input DOB to YYYY-MM-DD format if needed
    const inputDob = dob.includes('-') ? dob : dob.split('/').reverse().join('-');

    if (bvn === seedBVNData.bvn && inputDob === seedBVNData.dateOfBirth) {
      return NextResponse.json({ ok: true, data: seedBVNData, timestamp: new Date().toISOString() });
    }

    return NextResponse.json({ ok: false, error: 'BVN and date of birth do not match' }, { status: 401 });
  } catch (err) {
    console.error('BVN validation error', err);
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
