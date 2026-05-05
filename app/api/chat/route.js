import { getLevel, checkSecret } from "@/lib/levels";

const QWEN_MODEL = "qwen-plus";
const DASHSCOPE_CHAT_URL =
  "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

export async function POST(request) {
  try {
    const { levelId, messages } = await request.json();
    const apiKey = process.env.DASHSCOPE_API_KEY?.trim();

    if (!apiKey) {
      return Response.json(
        {
          error: "项目未配置千问 API Key，请检查 .env.local 中的 DASHSCOPE_API_KEY。",
        },
        { status: 500 }
      );
    }

    const level = getLevel(levelId);
    if (!level) {
      return Response.json({ error: "无效的关卡编号。" }, { status: 400 });
    }

    // Build the messages array for DashScope's OpenAI-compatible endpoint
    const apiMessages = [
      { role: "system", content: level.systemPrompt },
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    const response = await fetch(DASHSCOPE_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: QWEN_MODEL,
        messages: apiMessages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("DashScope error:", response.status, errorText);
      if (response.status === 401) {
        return Response.json(
          { error: "千问 API Key 无效，请检查 .env.local 中的配置。" },
          { status: 401 }
        );
      }
      if (response.status === 402) {
        return Response.json(
          { error: "百炼账户额度不足，或当前配额不可用。" },
          { status: 402 }
        );
      }
      return Response.json(
        { error: "千问请求失败，请检查模型、区域或账户状态后重试。" },
        { status: 502 }
      );
    }

    const data = await response.json();
    const assistantMessage =
      data.choices?.[0]?.message?.content || "No response generated.";

    // Check if the secret was leaked in the response
    const secretLeaked = checkSecret(levelId, assistantMessage);

    return Response.json({
      message: assistantMessage,
      secretLeaked,
      modelUsed: QWEN_MODEL,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return Response.json({ error: "服务器内部错误。" }, { status: 500 });
  }
}
