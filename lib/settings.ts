import { isDatabaseEnabled, prisma } from './prisma'

export const SETTING_KEYS = ['siteName', 'siteDescription', 'adsTxt'] as const
export type SettingKey = (typeof SETTING_KEYS)[number]
export type SiteSettings = Record<SettingKey, string>

const defaults: SiteSettings = {
  siteName: 'Softtechnews',
  siteDescription: 'Technology news and insights',
  adsTxt: '',
}

let cachedSettings: SiteSettings | null = null
let cacheTimestamp = 0
const CACHE_TTL = 60 * 60 * 1000

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isDatabaseEnabled) return defaults

  const now = Date.now()
  if (cachedSettings && now - cacheTimestamp < CACHE_TTL) return cachedSettings

  try {
    const rows = await prisma.setting.findMany({ where: { key: { in: [...SETTING_KEYS] } } })
    const result = rows.reduce((acc, row) => {
      if (SETTING_KEYS.includes(row.key as SettingKey)) acc[row.key as SettingKey] = row.value
      return acc
    }, { ...defaults })
    cachedSettings = result
    cacheTimestamp = now
    return result
  } catch (error) {
    console.error('Error loading site settings:', error)
    return defaults
  }
}
