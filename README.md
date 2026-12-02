# ふたりのおばけ絵師 / Two Ghost Painters

[Play Two Ghost Painters in your browser](https://two-ghost-painters.studio-gennai1.workers.dev/)

Ask two painters to stamp stars beside the ghost. Ao chooses the left and Beni chooses the right. Tap **beside**, choose **To the right**, and predict whose picture will change before pressing **Paint again**. The next challenge lets children try the same idea with a number. After three challenges they can make a puzzle for someone beside them.

同じ「よこ」を読んで、あおは星を左に、べには右に描いた。子どもが星に触れ、一語を書き直すと、ふたりの絵がそろう。小学校低学年の子どもと、ことばの授業で隣に座る先生のための一画面の遊びです。

![Design reference for the first round](docs/first-round.webp)

## Kiroで始める

このフォルダをKiroで開きます。Kiro CLIが作成した[仕様](.kiro/specs/two-ghost-painters/requirements.md)、[開発チームの起動手順](docs/kiro-cli.md)、[実装・検証記録](docs/implementation.md)を参照してください。

## 起動とテスト（実装済み・Node 24で実行確認）

```sh
npm test          # 55件の自動テスト（node:test、依存なし）
npm run build     # public/ + src/ + assets/art -> dist/
npm run preview   # build後、dist/ だけを http://127.0.0.1:4186/ で配信（PORT=で変更）
```

4186番が既に使われている場合（既存のプレビューなど）は、新しく起動せずそちらを使う。実ブラウザでの確認範囲と未確認事項は [docs/implementation.md](docs/implementation.md)、仕様は `.kiro/specs/two-ghost-painters/`。

| 読むもの | 決められること |
|---|---|
| [プロジェクト概要](docs/product.md) | 目的、子どもと先生の使い方、3つのお題と学びのねらい |
| [画面・文言・操作](docs/interaction.md) | スタンプと語のつながり、狭い画面、フォーカス、日英文言 |
| [実装設計](docs/engineering.md) | 決定的な二つの解釈、入力文法、データの寿命、画像の配布 |
| [受け入れ試験](docs/acceptance.md) / [データ](fixtures/acceptance.json) | 正常・異常・やり直し・アクセシビリティをどう確かめるか |
| [素材台帳](assets/README.md) / [デザイン相談](docs/design-review.md) | 7枚の画像の配置、由来、Claude Codeの案をどう採用したか |
| [応募と実装記録](docs/submission.md) | Kiro利用を何で示すか、締切、英語のデモ構成と公開前確認 |

## 以前の試作との関係

11月26日のCodex試作（隣の `../two-ghost-painters`、コミット `c920b9a`）は発想・挙動を確かめた日本語の参考版。任意で旧チェックアウトの `public/index.html` を直接開ける。既存の60通りの検証は旧版の結果。応募版はこのフォルダだけで開発でき、旧版のソース・依存・サーバーへの参照は不要。初期資料と素材はCodexが準備し、相談役はClaude Code。応募版の仕様・実装・試験はKiro CLIが担当し、操作確認をCodexが行った。

## License

The source code is released under the [MIT License](LICENSE). The illustrations in `assets/art/` and their depiction in the two design images under `docs/` are included for public viewing of the game and hackathon judging. The creator reserves the rights they hold in the artwork. See the [artwork notice](assets/README.md#artwork-notice).
