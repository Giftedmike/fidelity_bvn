import { NextResponse } from 'next/server';
import { pool } from '../../../lib/db';

export async function GET() {
  try {
    const [rows] = await pool.query("SELECT NOW() as now");
    console.log('DB test query successful', rows);
    return NextResponse.json({ ok: true, rows });
  } catch (err) {
    console.error('DB test query failed', err);
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
