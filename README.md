# ふたりのおばけ絵師 / Two Ghost Painters

同じ「よこ」を読んで、あおは星を左に、べには右に描いた。子どもが星に触れ、一語を書き直すと、ふたりの絵がそろう。小学校低学年の子どもと、ことばの授業で隣に座る先生のための一画面の遊びです。

![Design reference for the first round](docs/first-round.webp)

## Kiroで始める

このフォルダをKiroのプロジェクトルートとして開く。Kiroの **Feature Spec** を新規作成し、下の依頼文を渡す。アプリ実装・テスト・実装用Specの生成はこれから。起動コマンドはKiroが実装し、動作確認した時点でこの節に追記する。KiroのWeb版を使う場合は、実際にこのフォルダを含むリポジトリを開けることを確認する。ローカルのまま始めるにはIDEまたはCLIを使う。

> このプロジェクトの応募版をKiro自身のエージェントで実装してください。README、.kiro/steering/project.md、docsのproduct、interaction、engineering、acceptanceを読み、最初のラウンド「beside → right」用のFeature Specを作ってください。まず要件・設計・タスクを対応づけ、assets/artの実素材とfixturesの期待値を使って、初期二枚 → 手がかりを触る → 単語を直す → 描き直す → 一致、を通してください。その後、数のお題、自由入力、日英、キーボード、オフライン検証へ進んでください。実行して確かめた箇所と残課題を記録してください。

| 読むもの | 決められること |
|---|---|
| [体験と範囲](docs/product.md) | 誰が何に気づけば成功か。3つのお題と「正解」の意味 |
| [画面・文言・操作](docs/interaction.md) | スタンプと語のつながり、狭い画面、フォーカス、日英文言 |
| [実装設計](docs/engineering.md) | 決定的な二つの解釈、入力文法、データの寿命、画像の配布 |
| [受け入れ試験](docs/acceptance.md) / [データ](fixtures/acceptance.json) | 正常・異常・やり直し・アクセシビリティをどう確かめるか |
| [素材台帳](assets/README.md) / [デザイン相談](docs/design-review.md) | 7枚の画像の配置、由来、Claude Codeの案をどう採用したか |
| [応募と実装記録](docs/submission.md) | Kiro利用を何で示すか、締切、英語のデモ構成と公開前確認 |

## 以前の試作との関係

11月26日のCodex試作（隣の `../two-ghost-painters`、コミット `c920b9a`）は発想・挙動を確かめた日本語の参考版。任意で旧チェックアウトの `public/index.html` を直接開ける。既存の60通りの検証は旧版の結果。応募版はこのフォルダだけで開発でき、旧版のソース・依存・サーバーへの参照は不要。初期資料と素材はCodexが準備し、相談役はClaude Code。Kiroの実装実績は、今後実際に行った作業から記録する。
