import {timingSafeEqual} from 'node:crypto';

export function hasAccess(header:string|null,password:string) {
  if (!header?.startsWith('Basic ') || !password) return false;
  try {
    const actual = Buffer.from(header.slice(6),'base64');
    const expected = Buffer.from('reviewer:'+password);
    return actual.length === expected.length && timingSafeEqual(actual,expected);
  } catch {return false;}
}

