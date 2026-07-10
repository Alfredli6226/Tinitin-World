import { getTenantBySlug, getDefaultTenantConfig } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import TenantHomeClient from './_home-client'

type Props = {
  params: Promise<{ tenant: string }>
}

export default async function TenantHomePage({ params }: Props) {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug) ?? getDefaultTenantConfig()

  if (!tenantConfig) {
    notFound()
  }

  return <TenantHomeClient tenantConfig={tenantConfig} slug={slug} />
}
