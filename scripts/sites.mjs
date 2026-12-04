import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const STAND_INS = {
  'NHKGeneralTV.jp': 'JOAKDTV.jp'
}

const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')

const attr = (attrs, name) => {
  const m = new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)
  return m ? unescape(m[1]) : ''
}

export function parseSiteChannels(xml) {
  const out = []
  for (const m of xml.matchAll(/<channel\b([^>]*)>([\s\S]*?)<\/channel>/g)) {
    const xmltvId = attr(m[1], 'xmltv_id')
    if (!xmltvId) continue
    const [channel, feed = ''] = xmltvId.split('@')
    out.push({
      channel,
      feed,
      site: attr(m[1], 'site'),
      site_id: attr(m[1], 'site_id'),
      lang: attr(m[1], 'lang'),
      site_name: unescape(m[2].trim())
    })
  }
  return out
}

export function indexSiteChannels(list) {
  const index = new Map()
  for (const g of list) {
    if (!g.site || !g.site_id || g.site_id === '#') continue
    if (!index.has(g.channel)) index.set(g.channel, [])
    index.get(g.channel).push(g)
  }
  return index
}

export function extraCandidates(id, index) {
  const [channel, feed = ''] = id.split('@')
  const country = channel.split('.').pop()
  const keys = []
  if (feed) keys.push(`${feed}.${country}`)
  if (STAND_INS[channel]) keys.push(STAND_INS[channel])
  return keys.flatMap(k => index.get(k) || [])
}

export async function loadSiteChannels(dir) {
  const list = []
  for (const site of await readdir(dir, { withFileTypes: true })) {
    if (!site.isDirectory()) continue
    for (const f of await readdir(join(dir, site.name))) {
      if (f.endsWith('.channels.xml')) list.push(...parseSiteChannels(await readFile(join(dir, site.name, f), 'utf8')))
    }
  }
  return indexSiteChannels(list)
}
