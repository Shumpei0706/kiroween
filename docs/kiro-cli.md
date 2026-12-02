# Kiro CLI で開発する

このMacでは既存のチェックアウトを使う。専用のプロファイルは `.kiro/agents/` にあり、Homebrew版 Kiro CLI 2.33.1 の `--v3` を使う。

```sh
cd /Volumes/external/LocalRepository/kiroween
kiro-cli whoami
kiro-cli chat --list-models
kiro-cli chat --v3 --agent studio-lead 'Read the handoff and create the first-round requirements, design, and tasks under .kiro/specs. Implement the playable bilingual game, run the acceptance tests, delegate parallel reviews to lesson-review and local-review, then fix verified findings. Record what actually ran in docs/implementation.md.'
```

`studio-lead` が唯一の編集担当。初題の星をタップして一語を直し、二枚の絵がそろうところまで実装したら、`lesson-review` は子どもの操作、言語切替、キーボードと狭幅表示を、`local-review` は決定的な判定、合成fixture、自由入力のデータ経路を確認する。両者のツールは読み取りのみ。実行と修正は親へ戻す。目視していない画面や実行していない試験は保留と記録する。

初回は Auto。実装後に具体的な不具合が残った場合は、ログイン中の `/model` に表示される Sonnet を通常の修正、Opus を複数箇所にまたがる原因調査の候補とする。有料プランへの変更はこの開発フローに含まれない。CLIを接続する場合は `kiro-cli login --license free` で大会特典と同じGoogleアカウントを選ぶ。クレジットの残高とCLIの認証は別々に確認する。

[公式モデル一覧](https://kiro.dev/docs/models/) · [サブエージェント](https://kiro.dev/docs/chat/subagents/) · [プロファイルの仕様](https://kiro.dev/docs/custom-agents/configuration-reference/)
