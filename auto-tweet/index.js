require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const { GoogleGenerativeAI } = require("@google/generative-ai");
const { TwitterApi } = require("twitter-api-v2");
const { pickTemplate, getSystemPrompt, getUserPrompt } = require("./prompt");

async function generateTweet() {
  const template = pickTemplate();
  console.log(`使用テンプレート: ${template.id}（${template.name}）`);
  console.log(`文字数範囲: ${template.min}〜${template.max}字`);

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: getSystemPrompt(template),
    generationConfig: {
      // thinking モードを無効化してシンプルな出力を得る
      thinkingConfig: { thinkingBudget: 0 },
    },
  });

  const MAX_RETRIES = 5;
  let bestCandidate = null;

  for (let i = 1; i <= MAX_RETRIES; i++) {
    const result = await model.generateContent(getUserPrompt(template));
    const text = result.response.text().trim();

    if (text.length >= template.min && text.length <= template.max) {
      return text;
    }
    console.log(`  リトライ ${i}/${MAX_RETRIES}：${text.length}字（範囲外）`);

    // 長すぎる候補より短い候補（max に近いもの）を優先して保存
    if (
      text.length >= template.min &&
      (bestCandidate === null || text.length < bestCandidate.length)
    ) {
      bestCandidate = text;
    }
  }

  // フォールバック: max を超えた候補を max 字で切り詰めて使用
  if (bestCandidate !== null) {
    const truncated = bestCandidate.slice(0, template.max);
    console.log(`  フォールバック: ${bestCandidate.length}字 → ${truncated.length}字に切り詰め`);
    return truncated;
  }

  throw new Error(`${MAX_RETRIES}回試みましたが、適切な文字数のツイートを生成できませんでした`);
}

async function postTweet(text) {
  const client = new TwitterApi({
    appKey: process.env.X_API_KEY,
    appSecret: process.env.X_API_SECRET,
    accessToken: process.env.X_ACCESS_TOKEN,
    accessSecret: process.env.X_ACCESS_SECRET,
  });

  // 改行をスペースに変換（X Free APIの制限対応）
  const singleLine = text.replace(/\n+/g, " ").trim();

  const rwClient = client.readWrite;
  const response = await rwClient.v2.tweet(singleLine);
  return response.data.id;
}

async function main() {
  console.log("=== X Auto Tweet ===");
  console.log(`実行日時: ${new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}`);

  console.log("\n[1/2] Gemini APIでツイートを生成中...");
  const tweet = await generateTweet();
  console.log("\n--- 生成されたツイート ---");
  console.log(tweet);
  console.log(`\n文字数: ${tweet.length}字`);

  console.log("\n[2/2] X（Twitter）に投稿中...");
  let tweetId;
  try {
    tweetId = await postTweet(tweet);
  } catch (e) {
    console.error("\n投稿エラー詳細:", JSON.stringify(e.data ?? e.message, null, 2));
    throw e;
  }
  console.log(`\n投稿完了！ Tweet ID: ${tweetId}`);
  console.log(`URL: https://x.com/i/web/status/${tweetId}`);
}

main().catch((err) => {
  const message = err.message ?? "";

  if (message.includes("適切な文字数のツイートを生成できませんでした")) {
    console.warn("\n[SKIP] ツイート生成に失敗しました。今回の実行をスキップします。");
    process.exit(0);
  }

  console.error("\n[ERROR]", message);
  process.exit(1);
});
