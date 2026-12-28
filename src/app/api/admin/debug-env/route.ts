import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const adminVars = Object.keys(process.env)
    .filter(k => k.includes('ADMIN') || k.includes('PASSWORD') || k.includes('PASS') || k.includes('CREDENTIAL') || k.includes('SECRET') || k.includes('TOKEN'))
    .reduce((acc, key) => {
      acc[key] = {
        length: process.env[key]?.length || 0,
        firstChars: process.env[key] ? process.env[key].substring(0, 3) + '...' : 'NOT SET',
        environment: 'ALL'
      };
      return acc;
    }, {} as Record<string, any>);

  return NextResponse.json({
    vercelEnv: process.env.VERCEL_ENV,
    nodeEnv: process.env.NODE_ENV,
    adminVariables: adminVars,
    allEnvKeys: Object.keys(process.env).filter(k => k.includes('ADMIN') || k.includes('PASSWORD') || k.includes('PASS')),
    recommended: 'Use ADMIN_AUTH_PASSWORD instead of ADMIN_PASSWORD'
  });
}
