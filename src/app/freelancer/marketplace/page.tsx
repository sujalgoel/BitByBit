import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { MarketplaceClient } from './marketplace-client'

export default async function MarketplacePage() {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') redirect('/login')

  return <MarketplaceClient />
}
