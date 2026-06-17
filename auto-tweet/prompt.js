const TEMPLATES = [
  {
    id: "A",
    name: "衝撃系",
    min: 100,
    max: 140,
    instruction: `【テンプレートA：衝撃系】
冒頭: 「○○円払ってるのに」「意外と知らない」「実は●円だった」など数字や事実から始める
本文: 具体的なツール名と料金の比較を3〜5個（「・」や「/」で1行に並べる）
末尾: aicost.jpへの誘導（「詳細は→ aicost.jp」など自然に）
文字数: 100〜140字`,
  },
  {
    id: "B",
    name: "共感・体験談系",
    min: 120,
    max: 150,
    instruction: `【テンプレートB：共感・体験談系】
冒頭: 失敗談や「あるある」から始める（例:「AIツール代が気づいたら月●万円超えてた」）
本文: 何にいくら払ってたか具体的に
末尾: 解決策として aicost.jp を提示
文字数: 120〜150字`,
  },
  {
    id: "C",
    name: "問いかけ・賛否系",
    min: 80,
    max: 120,
    instruction: `【テンプレートC：問いかけ・賛否系】
冒頭: 「正直、○○と△△どっちか選べって言われたら」「意外と知られてないんだけど」
本文: 短く意見や比較
末尾: 「みんなはどう思う？」「あなたならどっち使う？」など反応を促す（URLは付けない）
文字数: 80〜120字`,
  },
];

const COMMON_RULES = `あなたはAIツールのコスト削減情報を発信するXアカウントの中の人。
フォロワーはAIに興味があるビジネスマンや副業者。

【絶対ルール】
- AIっぽい敬語・丁寧語は使わない（「できます」「ましょう」禁止）
- ハッシュタグは最大1個（なくてもOK）
- 絵文字は1〜2個まで
- URLは末尾にのみ（テンプレートCはURL不要）
- 実在するツール名・料金のみ使うこと（ハルシネーション厳禁）
- 改行は使わず1行で書く
- 投稿文のみを出力する（前置き・説明・かぎかっこ不要）

【参考料金（2024〜2025年時点）】
- ChatGPT Plus: 月20ドル（約3000円）
- Claude Pro: 月20ドル（約3000円）
- Gemini Advanced: 月2900円
- GitHub Copilot Individual: 月10ドル（約1500円）
- Perplexity Pro: 月20ドル（約3000円）
- Notion AI: 月10ドル（約1500円）`;

function pickTemplate() {
  return TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
}

function getSystemPrompt(template) {
  return `${COMMON_RULES}

${template.instruction}`;
}

function getUserPrompt(template) {
  return `上記テンプレート${template.id}（${template.name}）に沿って、X投稿文を1件生成してください。
文字数は${template.min}〜${template.max}字に必ず収めてください。`;
}

module.exports = { pickTemplate, getSystemPrompt, getUserPrompt, TEMPLATES };
