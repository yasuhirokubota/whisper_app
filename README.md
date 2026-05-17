# whisper — ローカル起動ガイド

## 1. Node.js のインストール（初回のみ）

https://nodejs.org/ja/ にアクセスし、**LTS 版**をダウンロードしてインストールしてください。

インストール後、PowerShell を**一度閉じて再度開き**、動作確認:

```powershell
node -v   # v20.x.x のように表示されれば OK
npm -v
```

## 2. 依存パッケージのインストール（初回のみ）

PowerShell でこのフォルダに移動してインストール:

```powershell
cd "C:\Users\yasuh\OneDrive\デスクトップ\media_backup\whisper"
npm install
```

## 3. 起動

```powershell
npm run dev
```

以下の2つが同時に起動します:
- **Express バックエンド** → http://localhost:3001
- **Vite フロントエンド** → http://localhost:5173

ブラウザで http://localhost:5173 を開いてください。

## 4. デモ用ログイン

- 招待コード: `WELCOME` または `DEMO` でアカウント作成できます
- 複数ブラウザ（例: Chrome と Edge）でそれぞれ別ユーザーとしてログインすると、実際にメッセージのやり取りを確認できます

## データの保存場所

`whisper/data.json` に全データが保存されます。リセットしたい場合はこのファイルを削除してください。
