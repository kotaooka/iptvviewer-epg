<div align="center">

<h1>iptvviewer-epg</h1>

<p><b>IPTV Viewer 用の番組表（XMLTV）を毎日作って配るリポジトリ。</b></p>

<p>
<a href="https://github.com/kotaooka/iptvviewer-epg/releases/download/epg/guide.xml.gz"><b>番組表（guide.xml.gz）</b></a> ·
<a href="https://github.com/kotaooka/iptvviewer-epg/releases/tag/epg"><b>Release「epg」</b></a>
</p>

<p>
<a href="https://github.com/kotaooka/iptvviewer-epg/actions/workflows/epg.yml"><img src="https://img.shields.io/github/actions/workflow/status/kotaooka/iptvviewer-epg/epg.yml?branch=main&style=flat&label=Update EPG" alt="Update EPG"></a>
<img src="https://img.shields.io/badge/format-XMLTV-5B6EE1?style=flat" alt="format XMLTV">
<a href="LICENSE"><img src="https://img.shields.io/github/license/kotaooka/iptvviewer-epg?style=flat&color=5B6EE1" alt="License"></a>
</p>

</div>

- [iptv-org/epg](https://github.com/iptv-org/epg) の取得ツールを GitHub Actions で毎日 03:17 JST に実行する。
- 対象は iptv-org のプレイリストに載っている局のうち、指定した国（既定：日本・アメリカ・イギリス・韓国・中国・香港・オーストリア・オーストラリア・フランス・スイス・イスラエル）で番組表の取得元がある局。
- iptv-org の取得元一覧に無い日本の地上波の局は、プレイリストの `@` の後ろのコールサイン（例：`NipponTV.jp@JOAXDTV` の `JOAXDTV`）で、iptv-org/epg の取得元サイトの局を探す。NHK 総合は、取得元が無い地域の局も NHK 東京の総合の番組表を使う（地域の番組の時間はずれる）。
- 取得元サイトが失敗した局は、別の取得元に切り替えて最大 4 回まで取り直す。
- 結果は Release `epg` に `guide.xml.gz` として置く。
- 配るのは番組名・副題・放送時間・ジャンル・話数と局名だけ。あらすじ・画像・出演者・レーティングなどは含めない。

```mermaid
flowchart LR
  T["GitHub Actions<br/>毎日 03:17 JST<br/>（手動実行も可）"] --> L["対象局を選ぶ<br/>iptv-org のプレイリストのうち<br/>指定した国で取得元がある局"]
  L --> G["iptv-org/epg の<br/>取得ツールを用意"]
  G --> F["番組表を<br/>取得元サイトから取る"]
  F --> Q{"取れなかった局が<br/>あるか"}
  Q -- "ある（4回目まで）" --> R["その局を別の<br/>取得元に切り替える"] --> F
  Q -- "ない／4回終えた" --> M["結果をまとめて<br/>guide.xml.gz（XMLTV）"]
  M --> RL["Release「epg」に置く"]
  RL --> V["IPTV Viewer が<br/>URL から読む"]
```

```
https://github.com/kotaooka/iptvviewer-epg/releases/download/epg/guide.xml.gz
```

国や日数を変えて今すぐ作り直すときは Actions → Update EPG → Run workflow で入力する。定期実行の国は `.github/workflows/epg.yml` の `COUNTRIES` の既定値で変える。

## ライセンス

このリポジトリのコード（`scripts/`・`.github/workflows/`）は [MIT License](LICENSE)。

Release で配る `guide.xml.gz` の番組情報は各取得元サイトのもので、MIT License の対象外。権利は各取得元にあり、利用は各取得元の規約に従う。取得ツールは [iptv-org/epg](https://github.com/iptv-org/epg)（Unlicense）を実行時に取得して使っており、このリポジトリには含まない。
