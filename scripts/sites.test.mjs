import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseSiteChannels, indexSiteChannels, extraCandidates } from './sites.mjs'

const MYJCOM = `<?xml version="1.0" encoding="UTF-8"?>
<channels>
  <channel site="tvguide.myjcom.jp" site_id="2_1024_32736" lang="ja" xmltv_id="JOAKDTV.jp@SD">NHK東京　総合</channel>
  <channel site="tvguide.myjcom.jp" site_id="2_1040_32738" lang="ja" xmltv_id="JOAXDTV.jp@SD">日本テレビ</channel>
  <channel site="tvguide.myjcom.jp" site_id="120_183_65406" lang="ja" xmltv_id="DisneyChannel.jp@SD">ディズニー・チャンネルHD</channel>
  <channel site="tvguide.myjcom.jp" site_id="9_9_9" lang="ja" xmltv_id="">名前だけ</channel>
</channels>
`

const NTV = `<channels>
  <channel site="ntv.co.jp" site_id="#" lang="ja" xmltv_id="JOAXDTV.jp">Nippon TV</channel>
</channels>`

const index = indexSiteChannels([...parseSiteChannels(MYJCOM), ...parseSiteChannels(NTV)])

test('parseSiteChannels reads site, site_id, lang, xmltv_id and name', () => {
  const list = parseSiteChannels(MYJCOM)
  assert.equal(list.length, 3)
  assert.deepEqual(list[1], {
    channel: 'JOAXDTV.jp', feed: 'SD', site: 'tvguide.myjcom.jp', site_id: '2_1040_32738', lang: 'ja', site_name: '日本テレビ'
  })
})

test('a playlist feed that is a callsign finds the site channel of that callsign', () => {
  const got = extraCandidates('NipponTV.jp@JOAXDTV', index)
  assert.deepEqual(got.map(g => [g.site, g.site_id]), [['tvguide.myjcom.jp', '2_1040_32738']])
})

test('site channels without a usable site_id are skipped', () => {
  assert.ok(extraCandidates('NipponTV.jp@JOAXDTV', index).every(g => g.site_id !== '#'))
})

test('NHK General TV of another area falls back to NHK Tokyo', () => {
  const got = extraCandidates('NHKGeneralTV.jp@JOJGDTV', index)
  assert.deepEqual(got.map(g => g.site_id), ['2_1024_32736'])
})

test('ordinary feeds such as SD or HD add nothing', () => {
  assert.deepEqual(extraCandidates('DisneyChannel.jp@SD', index), [])
  assert.deepEqual(extraCandidates('TVUYamagata.jp@JOWIDTV', index), [])
  assert.deepEqual(extraCandidates('CNN.us', index), [])
})
