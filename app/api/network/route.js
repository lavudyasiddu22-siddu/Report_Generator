import { NextResponse } from 'next/server';
import os from 'os';

export async function GET() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Look for IPv4 addresses that are not internal (127.0.0.1)
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }

  // Use the first non-internal address found, or fallback to localhost
  const ip = addresses.length > 0 ? addresses[0] : 'localhost';
  const port = process.env.PORT || 3000;

  return NextResponse.json({
    success: true,
    ip,
    port,
    url: `http://${ip}:${port}`
  });
}
