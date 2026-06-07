import Link from "next/link";
import { loginOrRegisterAction } from "@/app/actions/auth";
import { AppHeader } from "@/components/AppHeader";

export default function LoginPage() {
  return (
    <main className="page">
      <AppHeader />
      <section className="hero-grid">
        <div className="panel hero-panel">
          <span className="eyebrow">账号系统 MVP</span>
          <h1>登录后保存云端项目和导出记录。</h1>
          <p className="lead">
            第一阶段先落地账号入口和权限边界 UI。后续阶段接入邮箱密码认证、PostgreSQL 用户表和对象存储归属校验。
          </p>
          <div className="actions">
            <Link className="button primary" href="/projects">
              查看项目工作台
            </Link>
          </div>
        </div>
        <form action={loginOrRegisterAction} className="editor-panel form-grid">
          <h2>邮箱登录</h2>
          <div className="field">
            <label htmlFor="email">邮箱</label>
            <input id="email" name="email" placeholder="pilot@example.com" required type="email" />
          </div>
          <div className="field">
            <label htmlFor="password">密码</label>
            <input id="password" minLength={8} name="password" placeholder="至少 8 位" required type="password" />
          </div>
          <button className="button primary" name="intent" type="submit" value="login">
            登录
          </button>
          <button className="button" name="intent" type="submit" value="register">
            注册并登录
          </button>
          <p className="lead" style={{ fontSize: 14 }}>
            当前阶段使用本地 JSON 持久化账号和 HttpOnly 会话 Cookie，后续替换为 PostgreSQL/Prisma。
          </p>
        </form>
      </section>
    </main>
  );
}
