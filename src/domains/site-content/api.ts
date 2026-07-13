import { supabase } from '../../lib/supabase/client'

export type SiteContentMap = Record<string, string>

export interface SiteContentEntry {
  key: string
  value: string
  label: string
}

export async function fetchSiteContent(): Promise<SiteContentMap> {
  const { data, error } = await supabase.from('site_content').select('key, value')

  if (error) throw error

  return Object.fromEntries(data.map((row) => [row.key, row.value]))
}

export async function fetchSiteContentEntries(): Promise<SiteContentEntry[]> {
  const { data, error } = await supabase.from('site_content').select('key, value, label').order('key')

  if (error) throw error

  return data
}

export async function updateSiteContentValue(key: string, value: string): Promise<void> {
  const { error } = await supabase.from('site_content').update({ value }).eq('key', key)
  if (error) throw error
}
