export { auth as proxy } from '@/lib/auth'

export const config = {
  matcher: ['/employer/:path*', '/freelancer/:path*'],
}
