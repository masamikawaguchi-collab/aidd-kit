export interface Env {
  APP_ENV?: string;
  DB: D1Database;
}

interface ContactPayload {
  name: string;
  email: string;
  message: string;
  company?: string;
}

const menuItems = [
  {
    title: "Morning Plate",
    body: "自家製フォカッチャ、季節のスープ、浅煎りブレンド。朝の光に合う軽やかなセット。",
  },
  {
    title: "Soleil Curry",
    body: "香味野菜を煮込んだスパイスカレー。平日ランチでいちばん人気の定番メニュー。",
  },
  {
    title: "Golden Latte",
    body: "国産はちみつとオーツミルクで仕上げるやさしい甘さ。午後の定番ドリンク。",
  },
];

const highlights = [
  "駅から徒歩4分。大きな窓と木の質感で、ひとり時間も会話も落ち着く空間。",
  "朝8時から営業。出勤前のコーヒー、週末のブランチ、夕方の打ち合わせにも対応。",
  "豆・焼き菓子・ギフトカードも店頭で販売。初めての来店でも選びやすい導線を用意。",
];

const accessRows = [
  ["住所", "東京都渋谷区神南1-8-18 1F"],
  ["営業時間", "8:00 - 20:00（平日） / 9:00 - 19:00（土日祝）"],
  ["定休日", "毎月第2火曜"],
  ["アクセス", "JR渋谷駅 ハチ公口から徒歩4分"],
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, env: env.APP_ENV ?? "development" });
    }

    if (request.method === "POST" && url.pathname === "/api/contact") {
      return handleContact(request, env);
    }

    if (request.method === "GET" && url.pathname === "/thanks") {
      return htmlResponse(renderThanksPage());
    }

    if (request.method === "GET" && url.pathname === "/") {
      return htmlResponse(renderLandingPage(env.APP_ENV ?? "development"));
    }

    return new Response("Not Found", {
      status: 404,
      headers: securityHeaders("text/plain; charset=utf-8"),
    });
  },
};

async function handleContact(request: Request, env: Env): Promise<Response> {
  const formData = await request.formData();
  const payload: ContactPayload = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim(),
  };

  const errors = validateContact(payload);
  if (errors.length > 0) {
    return htmlResponse(renderLandingPage(env.APP_ENV ?? "development", errors, payload), 400);
  }

  await env.DB.prepare(
    `INSERT INTO contact_leads (name, email, message, created_at)
     VALUES (?1, ?2, ?3, datetime('now'))`
  )
    .bind(payload.name, payload.email, payload.message)
    .run();

  return Response.redirect(new URL("/thanks", request.url).toString(), 303);
}

function validateContact(payload: ContactPayload): string[] {
  const errors: string[] = [];

  if (payload.company) {
    errors.push("送信内容を確認できませんでした。時間をおいて再度お試しください。");
  }
  if (payload.name.length < 2 || payload.name.length > 80) {
    errors.push("お名前は2文字以上80文字以内で入力してください。");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.email.length > 160) {
    errors.push("メールアドレスの形式を確認してください。");
  }
  if (payload.message.length < 10 || payload.message.length > 1200) {
    errors.push("お問い合わせ内容は10文字以上1200文字以内で入力してください。");
  }

  return errors;
}

function renderLandingPage(envName: string, errors: string[] = [], values?: Partial<ContactPayload>): string {
  const errorBlock =
    errors.length > 0
      ? `<div class="notice" role="alert"><strong>入力内容を確認してください。</strong><ul>${errors
          .map((error) => `<li>${escapeHtml(error)}</li>`)
          .join("")}</ul></div>`
      : "";

  const menuCards = menuItems
    .map(
      (item) => `
        <article class="menu-card">
          <p class="eyebrow">Signature</p>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.body)}</p>
        </article>
      `
    )
    .join("");

  const highlightItems = highlights
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  const accessItems = accessRows
    .map(
      ([label, value]) => `
        <div class="access-row">
          <dt>${escapeHtml(label)}</dt>
          <dd>${escapeHtml(value)}</dd>
        </div>
      `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Cafe Soleil | 朝から夜まで、光の余白を楽しむカフェ</title>
    <meta
      name="description"
      content="渋谷駅徒歩4分。朝のコーヒー、昼のランチ、夕方の打ち合わせまで、やさしい光と香りに包まれるカフェ Café Soleil のコーポレートLP。"
    />
    <style>
      :root {
        --cream: #f6f0e7;
        --sand: #e6d7c4;
        --gold: #d18d3f;
        --olive: #5d6b4f;
        --forest: #304433;
        --ink: #1f221d;
        --white: #fffdf8;
        --shadow: 0 20px 50px rgba(49, 37, 19, 0.14);
        --radius-xl: 32px;
        --radius-lg: 20px;
      }

      * {
        box-sizing: border-box;
      }

      html {
        scroll-behavior: smooth;
      }

      body {
        margin: 0;
        font-family: "Noto Sans JP", "Hiragino Sans", sans-serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top left, rgba(255, 255, 255, 0.6), transparent 28%),
          linear-gradient(135deg, #f9f4ea 0%, #efe2cf 46%, #f7efe2 100%);
        line-height: 1.65;
      }

      a {
        color: inherit;
      }

      .shell {
        width: min(1120px, calc(100% - 32px));
        margin: 0 auto;
      }

      .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 24px 0 12px;
      }

      .brand {
        font-family: "Hiragino Mincho ProN", "Yu Mincho", serif;
        font-size: 1.3rem;
        letter-spacing: 0.08em;
      }

      .status {
        display: inline-flex;
        gap: 8px;
        align-items: center;
        padding: 8px 12px;
        border-radius: 999px;
        background: rgba(255, 253, 248, 0.74);
        border: 1px solid rgba(48, 68, 51, 0.08);
        font-size: 0.82rem;
      }

      .hero {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 28px;
        align-items: stretch;
        padding: 24px 0 36px;
      }

      .hero-copy,
      .hero-panel,
      .section-card,
      .menu-card,
      .contact-card,
      .access-card {
        background: rgba(255, 253, 248, 0.82);
        backdrop-filter: blur(14px);
        border: 1px solid rgba(48, 68, 51, 0.08);
        box-shadow: var(--shadow);
      }

      .hero-copy {
        padding: 56px;
        border-radius: 36px;
      }

      .eyebrow {
        margin: 0 0 12px;
        color: var(--olive);
        text-transform: uppercase;
        font-size: 0.82rem;
        letter-spacing: 0.16em;
      }

      h1,
      h2,
      h3 {
        font-family: "Hiragino Mincho ProN", "Yu Mincho", serif;
        line-height: 1.2;
        margin: 0;
      }

      h1 {
        font-size: clamp(2.7rem, 5.5vw, 5rem);
        max-width: 10ch;
      }

      h2 {
        font-size: clamp(2rem, 3vw, 3rem);
      }

      h3 {
        font-size: 1.35rem;
      }

      .lead {
        max-width: 34rem;
        margin: 24px 0 0;
        font-size: 1.05rem;
        color: rgba(31, 34, 29, 0.82);
      }

      .cta-row {
        display: flex;
        gap: 14px;
        flex-wrap: wrap;
        margin-top: 28px;
      }

      .button,
      button {
        appearance: none;
        border: none;
        cursor: pointer;
        text-decoration: none;
        font: inherit;
        border-radius: 999px;
        padding: 14px 22px;
        transition: transform 0.2s ease, opacity 0.2s ease, background 0.2s ease;
      }

      .button:hover,
      button:hover {
        transform: translateY(-1px);
      }

      .button-primary,
      button {
        background: linear-gradient(135deg, var(--gold), #e8b06d);
        color: var(--white);
      }

      .button-secondary {
        background: rgba(48, 68, 51, 0.06);
        border: 1px solid rgba(48, 68, 51, 0.1);
      }

      .hero-panel {
        border-radius: var(--radius-xl);
        padding: 26px;
        position: relative;
        overflow: hidden;
        min-height: 100%;
      }

      .hero-art {
        height: 100%;
        min-height: 440px;
        border-radius: 28px;
        background:
          linear-gradient(180deg, rgba(48, 68, 51, 0.1), transparent 35%),
          radial-gradient(circle at 20% 20%, rgba(255, 237, 179, 0.9), transparent 24%),
          linear-gradient(150deg, #7f6241 0%, #4e6547 52%, #263328 100%);
        position: relative;
      }

      .hero-art::before,
      .hero-art::after {
        content: "";
        position: absolute;
        border-radius: 999px;
      }

      .hero-art::before {
        inset: auto auto 18% 10%;
        width: 180px;
        height: 180px;
        background: rgba(255, 244, 218, 0.16);
        box-shadow: 120px 110px 0 10px rgba(245, 202, 141, 0.12);
      }

      .hero-art::after {
        inset: 12% 12% auto auto;
        width: 120px;
        height: 120px;
        background: rgba(255, 255, 255, 0.18);
      }

      .hero-note {
        position: absolute;
        right: 24px;
        bottom: 24px;
        width: min(290px, calc(100% - 48px));
        padding: 18px 20px;
        border-radius: var(--radius-lg);
        background: rgba(255, 253, 248, 0.92);
        box-shadow: 0 12px 30px rgba(29, 19, 5, 0.14);
      }

      main section {
        padding: 24px 0;
      }

      .section-head {
        display: flex;
        justify-content: space-between;
        gap: 18px;
        align-items: end;
        margin-bottom: 18px;
      }

      .section-card {
        border-radius: 28px;
        padding: 36px;
      }

      .highlights {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .highlights li,
      .menu-card,
      .contact-card,
      .access-card {
        border-radius: 24px;
        padding: 24px;
      }

      .highlights li {
        background: rgba(255, 255, 255, 0.58);
        border: 1px solid rgba(48, 68, 51, 0.08);
      }

      .menu-grid,
      .contact-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
      }

      .menu-card {
        min-height: 220px;
      }

      .contact-grid {
        grid-template-columns: 1fr 1fr;
        align-items: start;
      }

      .contact-card p,
      .menu-card p {
        margin: 14px 0 0;
      }

      .access-card dl {
        margin: 0;
      }

      .access-row {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid rgba(48, 68, 51, 0.08);
      }

      .access-row:last-child {
        border-bottom: none;
      }

      .access-row dt {
        color: var(--olive);
        font-weight: 700;
      }

      .notice {
        margin-bottom: 18px;
        padding: 16px 18px;
        border-radius: 18px;
        background: rgba(203, 66, 66, 0.08);
        border: 1px solid rgba(203, 66, 66, 0.16);
      }

      .notice ul {
        margin: 12px 0 0;
        padding-left: 20px;
      }

      form {
        display: grid;
        gap: 14px;
      }

      label {
        display: grid;
        gap: 8px;
        font-weight: 700;
      }

      input,
      textarea {
        width: 100%;
        border-radius: 18px;
        border: 1px solid rgba(48, 68, 51, 0.14);
        background: rgba(255, 255, 255, 0.88);
        padding: 14px 16px;
        font: inherit;
      }

      textarea {
        min-height: 180px;
        resize: vertical;
      }

      .honeypot {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }

      .footer {
        padding: 28px 0 40px;
        color: rgba(31, 34, 29, 0.7);
        font-size: 0.92rem;
      }

      @media (max-width: 900px) {
        .hero,
        .menu-grid,
        .contact-grid,
        .highlights {
          grid-template-columns: 1fr;
        }

        .hero-copy {
          padding: 32px 24px;
        }

        .hero-art {
          min-height: 320px;
        }
      }

      @media (max-width: 640px) {
        .shell {
          width: min(100% - 20px, 1120px);
        }

        .topbar {
          padding-top: 16px;
        }

        .hero {
          padding-top: 8px;
        }

        .section-card,
        .menu-card,
        .contact-card,
        .access-card {
          padding: 22px;
        }

        .access-row {
          grid-template-columns: 1fr;
          gap: 2px;
        }
      }
    </style>
  </head>
  <body>
    <header class="shell topbar">
      <div class="brand">Café Soleil</div>
      <div class="status" aria-label="runtime status">Cloudflare Workers / ${escapeHtml(envName)}</div>
    </header>

    <main class="shell">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow">Morning to Night</p>
          <h1 id="hero-title">朝から夜まで、光の余白を楽しむカフェ。</h1>
          <p class="lead">
            渋谷駅から徒歩4分。Café Soleil は、コーヒーを飲むだけでなく、
            ひと息つく時間そのものを整えるための場所です。出勤前の一杯も、
            週末のブランチも、打ち合わせも、やわらかな光の中で。
          </p>
          <div class="cta-row">
            <a class="button button-primary" href="#contact">来店前に問い合わせる</a>
            <a class="button button-secondary" href="#menu">人気メニューを見る</a>
          </div>
        </div>
        <div class="hero-panel">
          <div class="hero-art" aria-hidden="true"></div>
          <aside class="hero-note">
            <p class="eyebrow">This Week</p>
            <strong>季節限定: 柚子ハニートニック</strong>
            <p>春の柑橘を使った微炭酸ドリンク。ランチセットへの追加も人気です。</p>
          </aside>
        </div>
      </section>

      <section aria-labelledby="about-title">
        <div class="section-card">
          <div class="section-head">
            <div>
              <p class="eyebrow">About</p>
              <h2 id="about-title">はじめてでも、また来たくなる理由。</h2>
            </div>
            <p>ナチュラルで温かみのあるトーンを軸に、来店前の不安を減らす情報を一枚に整理しました。</p>
          </div>
          <ul class="highlights">
            ${highlightItems}
          </ul>
        </div>
      </section>

      <section id="menu" aria-labelledby="menu-title">
        <div class="section-head">
          <div>
            <p class="eyebrow">Menu</p>
            <h2 id="menu-title">まず知ってほしい、3つの定番。</h2>
          </div>
        </div>
        <div class="menu-grid">
          ${menuCards}
        </div>
      </section>

      <section aria-labelledby="access-title">
        <div class="contact-grid">
          <article class="access-card">
            <p class="eyebrow">Access</p>
            <h2 id="access-title">来店前に必要な情報を、すぐに。</h2>
            <dl>
              ${accessItems}
            </dl>
          </article>
          <article class="contact-card" id="contact">
            <p class="eyebrow">Contact</p>
            <h2>席予約や貸切相談はこちら</h2>
            <p>送信内容は Cloudflare D1 に保存されます。営業時間内に折り返しご連絡します。</p>
            ${errorBlock}
            <form method="post" action="/api/contact">
              <label>
                お名前
                <input name="name" type="text" autocomplete="name" required maxlength="80" value="${escapeHtml(
                  values?.name ?? ""
                )}" />
              </label>
              <label>
                メールアドレス
                <input
                  name="email"
                  type="email"
                  autocomplete="email"
                  required
                  maxlength="160"
                  value="${escapeHtml(values?.email ?? "")}"
                />
              </label>
              <label class="honeypot" aria-hidden="true">
                会社名
                <input name="company" type="text" tabindex="-1" autocomplete="off" />
              </label>
              <label>
                お問い合わせ内容
                <textarea name="message" required maxlength="1200">${escapeHtml(values?.message ?? "")}</textarea>
              </label>
              <button type="submit">問い合わせを送信する</button>
            </form>
          </article>
        </div>
      </section>
    </main>

    <footer class="shell footer">
      <p>© 2026 Café Soleil. This sample LP runs on Cloudflare Workers + D1.</p>
    </footer>
  </body>
</html>`;
}

function renderThanksPage(): string {
  return `<!DOCTYPE html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>お問い合わせありがとうございます | Café Soleil</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: linear-gradient(135deg, #f9f4ea, #efe2cf);
        font-family: "Noto Sans JP", "Hiragino Sans", sans-serif;
        color: #1f221d;
      }

      main {
        width: min(640px, calc(100% - 24px));
        padding: 36px;
        border-radius: 28px;
        background: rgba(255, 253, 248, 0.9);
        box-shadow: 0 20px 50px rgba(49, 37, 19, 0.14);
      }

      h1 {
        margin-top: 0;
        font-family: "Hiragino Mincho ProN", "Yu Mincho", serif;
        font-size: clamp(2rem, 4vw, 3rem);
      }

      a {
        display: inline-block;
        margin-top: 20px;
        padding: 12px 18px;
        border-radius: 999px;
        text-decoration: none;
        background: #d18d3f;
        color: #fffdf8;
      }
    </style>
  </head>
  <body>
    <main>
      <p>Contact Complete</p>
      <h1>お問い合わせありがとうございます。</h1>
      <p>内容を受け付けました。営業時間内に折り返しご連絡します。</p>
      <a href="/">トップへ戻る</a>
    </main>
  </body>
</html>`;
}

function securityHeaders(contentType: string): Headers {
  return new Headers({
    "content-type": contentType,
    "cache-control": "public, max-age=300",
    "content-security-policy":
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "permissions-policy": "geolocation=(), microphone=(), camera=()",
  });
}

function htmlResponse(html: string, status = 200): Response {
  return new Response(html, {
    status,
    headers: securityHeaders("text/html; charset=utf-8"),
  });
}

function json(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: securityHeaders("application/json; charset=utf-8"),
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
