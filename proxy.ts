import {NextResponse,type NextRequest} from 'next/server';
import {hasAccess} from './lib/access';

export function proxy(request: NextRequest) {
  const password = process.env.APP_ACCESS_PASSWORD;
  if (!password && process.env.VERCEL) {
    return new NextResponse('Set APP_ACCESS_PASSWORD in Vercel before opening this reviewer workspace.',{status:503});
  }
  if (password && !hasAccess(request.headers.get('authorization'),password)) {
    return new NextResponse('Sign in with the reviewer credentials supplied by Sumit.',{
      status:401,headers:{'WWW-Authenticate':'Basic realm="CampusFest reviewer workspace", charset="UTF-8"','Cache-Control':'no-store'},
    });
  }
  const response = NextResponse.next();
  response.headers.set('Cache-Control','private, no-store');
  return response;
}

export const config = {matcher:['/((?!_next/static|_next/image|favicon.svg).*)']};

