import { NextResponse } from 'next/server';
import { getSettings, saveSettings } from '../../../lib/settingsDb';

export async function GET() {
  const settings = getSettings();
  return NextResponse.json({ success: true, settings });
}

export async function POST(request) {
  try {
    const newSettings = await request.json();
    const result = saveSettings(newSettings);
    if (result.success) {
      return NextResponse.json({ success: true, settings: newSettings });
    } else {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }
}
