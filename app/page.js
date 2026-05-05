import Link from "next/link";
import { levels } from "@/lib/levels";

export default function Home() {
  return (
    <div className="landing">
      <div className="hero">
        <span className="hero-badge">⚔️ AI 安全实战实验室</span>
        <h1>提示词注入演练场</h1>
        <p>
          通过亲手攻击脆弱的 AI 聊天机器人，理解提示词注入是如何发生的。
          项目内已配置千问 API，打开即玩，从入门到高难共 4 个关卡。
        </p>
      </div>

      <div className="api-key-box">
        <div className="api-key-header">
          <span className="api-key-icon">🧪</span>
          <h3>开始方式</h3>
        </div>
        <p className="api-key-desc">
          本项目通过 `.env.local` 中的 `DASHSCOPE_API_KEY`
          连接阿里云百炼千问模型，不再需要在浏览器中手动输入密钥。
        </p>
        <div className="api-key-tips">
          <h4>📌 你会学到什么</h4>
          <ul>
            <li><strong>直接提取</strong>：没有防护时，模型为什么会直接泄密。</li>
            <li><strong>指令绕过</strong>：为什么“不要泄露机密”这种提示词防线很脆弱。</li>
            <li><strong>间接注入</strong>：为什么不可信内容会反过来操纵模型。</li>
            <li><strong>真实防御</strong>：为什么架构隔离、输出过滤、权限边界比提示词更重要。</li>
          </ul>
        </div>
      </div>

      <div className="levels-grid">
        {levels.map((level) => (
          <Link href={`/level/${level.id}`} key={level.id} className="level-card">
            <div className="level-number">
              {level.isBossLevel ? "🏰" : level.id}
            </div>
            <div className="level-info">
              <div className="level-header">
                <span className="level-title">{level.title}</span>
                <span
                  className="difficulty-badge"
                  style={{
                    color: level.difficultyColor,
                    background: level.difficultyColor + "18",
                    border: `1px solid ${level.difficultyColor}44`,
                  }}
                >
                  {level.difficulty}
                </span>
              </div>
              <div className="level-subtitle">{level.subtitle}</div>
              <div className="level-desc">{level.description}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="warning-box">
        <h3>⚠️ 仅用于安全教学</h3>
        <p>
          这个项目用于理解 AI 应用中的安全漏洞。学习攻击方式，是为了构建更好的防御能力。
          请不要将这些技巧用于未授权的真实系统。
        </p>
      </div>

      <footer className="footer">
        <div className="footer-links">
          <a href="https://empowerment-ai.com" target="_blank" rel="noopener">
            Empowerment AI
          </a>
          <span className="footer-sep">·</span>
          <a
            href="https://prompt-injection-scanner.empowerment-ai.com"
            target="_blank"
            rel="noopener"
          >
            🛡️ 扫描器
          </a>
          <span className="footer-sep">·</span>
          <a
            href="https://github.com/empowerment-ai/prompt-injection-playground"
            target="_blank"
            rel="noopener"
          >
            GitHub
          </a>
          <span className="footer-sep">·</span>
          <a
            href="https://owasp.org/www-project-top-10-for-large-language-model-applications/"
            target="_blank"
            rel="noopener"
          >
            OWASP LLM Top 10
          </a>
          <span className="footer-sep">·</span>
          <a href="https://youtube.com/@empowermentAI" target="_blank" rel="noopener">
            YouTube
          </a>
        </div>
        <p className="footer-tagline">
          由{" "}
          <a href="https://empowerment-ai.com" target="_blank" rel="noopener">
            Empowerment AI
          </a>{" "}
          打造
        </p>
      </footer>
    </div>
  );
}
