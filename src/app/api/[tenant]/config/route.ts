import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getTenantBySlug, getDefaultTenantConfig } from '@/lib/tenant'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tenant: string }> }
) {
  try {
    const { tenant: slug } = await params

    // Get tenant config
    const tenant = await getTenantBySlug(slug) ?? getDefaultTenantConfig()
    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
    }

    // Get config from tt_config table
    const sb = supabase()
    let configMap: Record<string, any> = {}

    if (sb) {
      const { data, error } = await sb
        .from('tt_config')
        .select('key, value')
        .eq('tenant_id', tenant.id)

      if (!error && data) {
        for (const row of data) {
          configMap[row.key] = row.value
        }
      }
    }

    return NextResponse.json({
      tenant: {
        name: tenant.name,
        slug: tenant.slug,
        logo_url: tenant.logo_url,
        favicon_url: tenant.favicon_url,
        primary_color: tenant.primary_color,
        secondary_color: tenant.secondary_color,
        feature_flags: tenant.feature_flags,
        contact_phone: tenant.contact_phone,
        contact_email: tenant.contact_email,
        contact_address: tenant.contact_address,
        social_links: tenant.social_links,
        hours_of_operation: tenant.hours_of_operation,
      },
      config: configMap,
      feature_flags: {
        ...tenant.feature_flags,
        ...(configMap.feature_flags || {}),
      },
    })
  } catch (error) {
    console.error('Error fetching public tenant config:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
