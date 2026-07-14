import { NextResponse } from 'next/server';

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

export default function middleware(req) {
  const url = req.nextUrl;
  
  // Get hostname of request (e.g. gora.localhost:3000, localhost:3000)
  const hostname = req.headers.get('host') || 'localhost:3000';

  // Extract the subdomain/custom domain.
  // For local development: if hostname is "subdomain.localhost:3000"
  // For production: if hostname is "subdomain.arenahub.com"
  
  // A simple way to detect a subdomain is to check if it's not the main domain
  // We'll define our main domains (localhost:3000 or arenahub.com)
  const mainDomains = [
    'localhost:3000', 
    'localhost:3001', 
    'www.localhost:3000', 
    'arenahub.com', 
    'www.arenahub.com',
    'erikosyah.my.id',
    'www.erikosyah.my.id',
    'arenahub.erikosyah.my.id',
    'www.arenahub.erikosyah.my.id'
  ];
  
  if (!mainDomains.includes(hostname) && !hostname.endsWith('.vercel.app')) {
    // It's a subdomain or custom domain!
    // E.g., "gora.localhost:3000" -> subdomain is "gora"
    const slug = hostname.split('.')[0];
    
    // We don't want to rewrite if the user is explicitly trying to go to a dashboard path
    // like gora.localhost:3000/login -> we should probably still serve the tenant's app,
    // but for now, let's just rewrite everything to the tenant route.
    
    // Rewrite to our dynamic route under /t/[slug]
    // If the path is "/", it goes to /t/[slug]
    // If the path is "/fields/123", it goes to /t/[slug]/fields/123
    return NextResponse.rewrite(new URL(`/t/${slug}${url.pathname}`, req.url));
  }

  return NextResponse.next();
}
