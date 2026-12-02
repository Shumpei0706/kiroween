# アート素材台帳

2026-11-30、Codexが内蔵の画像生成で本作のために制作。参照画像・実在キャラクター・ブランド・写真の入力なし。木版の工房を題材にした子ども向けの版画調。全てゲーム内でローカル参照するWebP。追加生成や外部の素材サービスなしで試作を組める。

| ファイル | ピクセル | 役割と配置 |
|---|---|---|
| [painter-ao.webp](art/painter-ao.webp) | 352×352 透過 | あお。ベレーと幅広筆。左の用紙の外の署名欄、表示40–72px |
| [painter-beni.webp](art/painter-beni.webp) | 352×352 透過 | べに。三角頭巾と細筆。右の署名欄。名前も表示 |
| [scene-ghost.webp](art/scene-ghost.webp) | 352×352 透過 | 二枚の中心に同じ向き・寸法で配置。反転や画面ごとのフィルターはかけない |
| [star.webp](art/star.webp) | 176×176 透過 | 位置と数を変える星一個。一回の配置が一個の星 |
| [flower.webp](art/flower.webp) | 176×176 透過 | 五弁の花一輪。子どもが数える単位は一輪 |
| [heart.webp](art/heart.webp) | 176×176 透過 | ハート一個。ほかのスタンプと同じ外枠寸法で表示 |
| [print-studio.webp](art/print-studio.webp) | 1200×800 不透過 | 工房の扉絵・動画用。忙しい画面や問題の紙面には置かない |

六つの透過カットは同一の生成原画からセルごとに抽出した。余白込み正方形。個別画像で読み込み、用紙を焼き込んだ比較例をゲーム本体に貼らない。工房画は別生成。授業や応募資料の表記案は “Original illustrations created for Two Ghost Painters with OpenAI image generation.”。これは由来の表示。コードのMITライセンスとイラストの利用範囲は、下の掲載条件を参照。第三者素材のライセンス名や独占権を推定しない。

原画は作業機の既存成果物フォルダ `/Volumes/external/Codex/two-ghost-painters/art-masters` に保存した。ビルドで依存するのはこのリポジトリにあるWebPだけ。[生成指示](prompts.md)

## Artwork notice

The seven WebP illustrations in `assets/art/` and the artwork shown in `docs/first-round.webp` and `docs/narrow-screen.webp` are included to display this game publicly and for hackathon judging. The MIT License applies to the source code. The creator reserves the rights they hold in the illustrations. For other reuse or redistribution of the artwork, request permission from the creator.

イラストはゲームの一般公開・ハッカソン審査用に同梱しています。制作者が有するイラストの権利は留保します。別の作品への利用や再配布については制作者へお問い合わせください。
