# はり太郎の配信手順

本番の正規URLは https://www.haritaro.jp/ 。CloudflareのWorker名は haritaro-oriental-medicine。検証用の workers.dev ホストではページに X-Robots-Tag で noindex を付ける。独自ドメインではこのヘッダーが付かないことを確認する。

## 自動公開

GitHub Actions の Haritaro Cloudflare が main への push と main からの手動実行を受け付ける。本番専用環境 haritaro-cloudflare のデプロイ許可は main ブランチのみ。環境の設定を変更する場合、タグや他のブランチに許可を広げない。

1. Node.js 24 と npm ci で依存関係を固定し、npm run build:cloudflare で公開設定、ビルド、型、SEO、検索、ナビゲーション、学習データの保存を検査する。
2. main の先頭とビルドしたコミットが一致した場合だけ、検査済みの成果物を npm run deploy:cloudflare で公開する。公開時のタグは git- とコミット先頭12文字。並列公開を防ぐため、一度に実行するのは1件。
3. npm run verify:production で主要5ページ、正規URL、検索への掲載設定、robots.txt、サイトマップを確認する。検索結果ページ /search は noindex が正常。公開前の失敗では現在の配信が継続する。公開後の検査が失敗した場合は既に反映されている可能性があるため、下記の復旧手順で対処する。
4. GitHub Actions の実行結果と Cloudflare Workers のデプロイ履歴を照合する。手動再実行には最新の main を使う。Vercel の完了通知だけでは本番反映を判断できない。

## 設定

環境変数は CLOUDFLARE_ACCOUNT_ID、NEXT_PUBLIC_GA_ID、NEXT_PUBLIC_CLARITY_ID、ADSENSE_ENABLED、ADSENSE_PUBLISHER_ID、ADSENSE_ARTICLE_SLOT_ID、NEXT_PUBLIC_ENABLE_SUBSCRIPTION_SALES。サブスクリプション販売は false。CLOUDFLARE_API_TOKEN は対象 Worker 限定の環境シークレットとして登録し、デプロイのステップだけに渡す。APIトークンや .env.local をコミットしない。

## 手動での確認

ローカルでは npm run build で従来の Next.js ビルドも確認する。Cloudflare の確認は npm run build:cloudflare と npm run start:vinext を使う。デプロイ前の確認だけを行う場合は npx cf deploy --prebuilt --dry-run を使う。
経穴のペン画4点には public/illustrations/responsive の既存AVIFを使う。原画を差し替える場合、同名のサイズ別ファイルと worker.mjs、PointPenPortrait.tsx の幅一覧も合わせて確認する。

## 復旧

Workers のデプロイ履歴から直前の正常版を選ぶ。ドメイン移行中は Vercel のデプロイとドメイン登録を維持する。DNSを戻す場合は、Vercel が両ホストで有効な証明書と正常なページを返すことを先に確認する。移行前の DNS は haritaro.jp の A が 216.198.79.1、www の CNAME が 6dcd27c236b4f84a.vercel-dns-017.com。Cloudflare 側で同じ値を DNS のみで配信すると、Worker 経由の配信を停止できる。ネームサーバー移行以前の委任先は dns01.muumuu-domain.com と dns02.muumuu-domain.com。
