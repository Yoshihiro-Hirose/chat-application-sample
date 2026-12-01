# chat-application-sample

Next.js と Auth.js を使った**ダミーのチャットアプリケーション**です。
AI や外部 API には接続しておらず、入力した文章を機械的に増幅して、ストリーミングで返すだけのサンプルです。

## 構成要素

| 要素 | 用途 |
|---|---|
| [Next.js](https://nextjs.org/) (App Router) | 画面とサーバーアクション |
| [Auth.js](https://authjs.dev/) (`next-auth` v5) | Credentials プロバイダーによるログイン |
| React | チャット画面 |

```
auth.js                          認証設定（固定ユーザー）
app/layout.jsx                   ルートレイアウト
app/page.jsx                     トップページ（未ログインならログイン画面へ移動）
app/chat.jsx                     チャット画面（ストリーム受信・表示）
app/actions.js                   ダミーチャットのサーバーアクション（ストリーミング応答）
app/api/auth/[...nextauth]/route.js  Auth.js のエンドポイント
```

チャットは API ルートではなく、**サーバーアクション**（`app/actions.js` の `chat`）として実装しています。
サーバーアクションが `ReadableStream` を返し、クライアントはそれを `getReader()` で少しずつ読み取って表示します。

## 実行手順

Node.js v24 で動作を確認しています。

1. `.env.local` に `AUTH_SECRET` を設定します（未作成の場合）。

   ```bash
   node -e "require('fs').appendFileSync('.env.local', 'AUTH_SECRET=' + require('crypto').randomBytes(32).toString('base64') + '\n')"
   ```

2. 依存パッケージをインストールします。

   ```bash
   npm ci
   ```

3. 開発サーバーを起動します。

   ```bash
   npm run dev
   ```

4. http://localhost:3000 を開きます。

本番ビルドで動かす場合は `npm run build` → `npm start` を実行してください。

## 認証

ユーザーは次の 1 つだけで、固定です（[auth.js](auth.js) に直接書いてあります）。

| ユーザー名 | パスワード |
|---|---|
| `user1` | `password1` |

- ログイン画面は Auth.js 標準のもの（`/api/auth/signin`）を使っています。
- 未ログインでトップページを開くと、ログイン画面に移動します。
- チャットのサーバーアクションも、未ログインで呼ぶとエラーになります。

## チャットの動作

メッセージを送ると、次のような応答がストリーミングで返ってきます。

```
3秒待機します
...
「hello」ですね！
hello!
hello!!
hello!!!
hello!!!!
hello!!!!!
チャット完了 [完了]
```

1. 最初に「x秒待機します」を返します。x は 1〜5 のランダムな整数です。
2. 待機中は 1 秒ごとに `.` を 1 つ返します。
3. 入力を増幅した本文を、複数行で 1 文字ずつ返します。
4. 最後に「チャット完了」を返します。

画面では、応答中の返信は薄く表示されます。完了すると通常の濃さに戻り、末尾に `[完了]` が付きます。

> 学習・動作確認用のサンプルです。固定の認証情報を使っているため、本番環境では使用しないでください。
