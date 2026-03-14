import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { JobDetailClient } from './job-detail-client'

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') redirect('/login')

  const { id } = await params
  return <JobDetailClient projectId={id} />
}
