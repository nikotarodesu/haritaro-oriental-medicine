# はり太郎の配信手順

本番の正規URLは https://www.haritaro.jp/ 。CloudflareのWorker名は haritaro-oriental-medicine。検証用の workers.dev ホストではページに X-Robots-Tag で noindex を付ける。独自ドメインではこのヘッダーが付かないことを確認する。

## 更新時

1. main の最新コミットを取得する。Node.js 24 と npm で npm ci を実行する。
2. 本番用の公開設定をビルド環境に用意する。NEXT_PUBLIC_GA_ID、NEXT_PUBLIC_CLARITY_ID、ADSENSE_ENABLED、ADSENSE_PUBLISHER_ID、ADSENSE_ARTICLE_SLOT_ID を確認する。NEXT_PUBLIC_ENABLE_SUBSCRIPTION_SALES は false。秘密鍵や .env.local はコミットしない。
3. npm run build、npm run test:site、npm run test:seo、npm run build:vinext の順に実行する。npm run start:vinext でローカル版を確認する。
4. 本番の配信先が Workers になっている場合、GitHub への push だけでは Worker の更新を確認できない。認証済みの環境から npx cf deploy --prebuilt --dry-run を実行し、Worker 名と成果物を確認してから npx cf deploy --prebuilt で反映する。公開後はバージョンIDと公開URLを記録する。
5. /、/tsubo、/tsubo/li4、/tsubo/compare、/search、/robots.txt、/sitemap.xml、旧URL /tsubo/LI4 と存在しないページを確認する。計測タグ、広告用メタタグ、シェア画像、検索、印刷画面も変更箇所に応じて確認する。

経穴のペン画4点には public/illustrations/responsive の既存AVIFを使う。原画を差し替える場合、同名のサイズ別ファイルと worker.mjs、PointPenPortrait.tsx の幅一覧も合わせて確認する。

## 復旧

Workers のデプロイ履歴から直前の正常版を選ぶ。ドメイン移行中は Vercel のデプロイとドメイン登録を維持する。DNSを戻す場合は、Vercel が両ホストで有効な証明書と正常なページを返すことを先に確認する。移行前の DNS は haritaro.jp の A が 216.198.79.1、www の CNAME が 6dcd27c236b4f84a.vercel-dns-017.com。Cloudflare 側で同じ値を DNS のみで配信すると、Worker 経由の配信を停止できる。ネームサーバー移行以前の委任先は dns01.muumuu-domain.com と dns02.muumuu-domain.com。
