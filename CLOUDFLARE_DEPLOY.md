# 💕 Cloudflare Pages 部署教程

> 本项目已完成 Cloudflare Pages 兼容性改造，使用 Upstash Redis 存储留言数据

---

## 📋 前置准备

### 1. 注册 Upstash Redis 数据库

Cloudflare Workers/Pages 不支持文件系统，需要使用云数据库存储留言。

#### Step 1: 注册 Upstash 账号

访问 [Upstash Console](https://console.upstash.com/) 注册账号（可使用 GitHub/Google 登录）

#### Step 2: 创建 Redis 数据库

1. 点击 **Create Database**
2. 配置数据库：
   - **Name**: `love-messages`（随意命名）
   - **Type**: 选择 **Regional**（免费）
   - **Region**: 选择离你最近的区域（如 `Asia Pacific (Tokyo)`）
   - **TLS**: 开启（默认）
3. 点击 **Create** 创建数据库

#### Step 3: 获取 Redis 凭证

创建成功后，在数据库详情页找到 **REST API** 部分：

```
REST API URL: https://xxxxx.upstash.io
REST API Token: AxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxQ
```

**重要：保存这两个值，稍后需要配置到 Cloudflare Pages！**

---

## 🚀 部署到 Cloudflare Pages

### 方式一：通过 Cloudflare Dashboard 部署（推荐）

#### Step 1: 推送代码到 GitHub

```bash
# 如果还没有 Git 仓库，先初始化
cd /root/love-message-board
git init
git add .
git commit -m "feat: 适配 Cloudflare Pages，使用 Upstash Redis"

# 推送到 GitHub（替换为你的仓库地址）
git remote add origin https://github.com/your-username/love-message-board.git
git push -u origin main
```

#### Step 2: 登录 Cloudflare

访问 [Cloudflare Dashboard](https://dash.cloudflare.com/)，登录你的账号

#### Step 3: 创建 Pages 项目

1. 在左侧菜单选择 **Workers & Pages**
2. 点击 **Create application** → **Pages** → **Connect to Git**
3. 授权连接你的 GitHub 账号
4. 选择 `love-message-board` 仓库

#### Step 4: 配置构建设置

```
项目名称: love-message-board（或自定义）
生产分支: main
框架预设: Next.js
构建命令: npx @cloudflare/next-on-pages
构建输出目录: .vercel/output/static
Root 目录: /（默认）
```

#### Step 5: 配置环境变量

在 **Environment variables** 部分添加：

| 变量名 | 值 |
|--------|-----|
| `KV_REST_API_URL` | 你的 Upstash Redis REST API URL |
| `KV_REST_API_TOKEN` | 你的 Upstash Redis REST API Token |
| `NODE_VERSION` | `20` |

**注意：** 生产环境和预览环境都要配置！

#### Step 6: 部署

点击 **Save and Deploy**，等待 2-3 分钟部署完成。

部署成功后，你会得到一个 `.pages.dev` 域名：
```
https://love-message-board.pages.dev
```

---

### 方式二：通过 Wrangler CLI 部署

#### Step 1: 安装 Wrangler

```bash
npm install -g wrangler
# 或者使用项目本地的 wrangler
npm install
```

#### Step 2: 登录 Cloudflare

```bash
wrangler login
```

浏览器会打开授权页面，点击 **Allow** 授权。

#### Step 3: 配置环境变量（本地测试）

创建 `.dev.vars` 文件（不要提交到 Git）：

```bash
cat > .dev.vars << 'EOF'
KV_REST_API_URL=https://xxxxx.upstash.io
KV_REST_API_TOKEN=AxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxQ
EOF
```

#### Step 4: 本地测试

```bash
npm run pages:dev
```

访问 `http://localhost:8788` 测试。

#### Step 5: 构建并部署

```bash
# 构建项目
npm run pages:build

# 部署到 Cloudflare Pages
npx wrangler pages deploy .vercel/output/static --project-name=love-message-board
```

#### Step 6: 配置生产环境变量

```bash
# 设置环境变量
npx wrangler pages secret put KV_REST_API_URL --project-name=love-message-board
# 输入你的 Upstash Redis URL

npx wrangler pages secret put KV_REST_API_TOKEN --project-name=love-message-board
# 输入你的 Upstash Redis Token
```

---

## 🔧 自定义域名（可选）

### Step 1: 添加域名到 Cloudflare

1. 在 Cloudflare Dashboard 添加你的域名
2. 按照提示修改域名的 DNS 服务器

### Step 2: 绑定域名到 Pages

1. 进入 Pages 项目设置
2. 点击 **Custom domains** → **Set up a custom domain**
3. 输入你的域名（如 `love.example.com`）
4. Cloudflare 会自动配置 DNS 记录

---

## 🎯 与原版的主要改动

### 1. 数据存储方式

| 原版 | Cloudflare 版本 |
|------|----------------|
| 本地文件 `data/messages.json` | Upstash Redis 云数据库 |
| Node.js `fs` API | Redis REST API |
| 单机存储 | 全球分布式存储 |

### 2. API 路由改动

**原版（文件系统）：**
```typescript
import fs from "fs/promises"
const messages = JSON.parse(await fs.readFile("messages.json"))
```

**Cloudflare 版本（Redis）：**
```typescript
import { Redis } from "@upstash/redis"
const redis = new Redis({ url, token })
const messages = await redis.lrange("love_messages", 0, -1)
```

### 3. 配置文件

- 新增 `.env.example` - 环境变量示例
- 新增 `wrangler.toml` - Cloudflare Pages 配置
- 修改 `package.json` - 添加部署脚本
- 修改 `next.config.mjs` - 边缘运行时配置

---

## 📊 性能优势

相比传统 VPS 部署，Cloudflare Pages 带来：

- ✅ **全球 CDN 加速** - 300+ 边缘节点，访问速度更快
- ✅ **自动 HTTPS** - 免费 SSL 证书
- ✅ **无限带宽** - 免费版无流量限制
- ✅ **自动扩容** - 应对高并发访问
- ✅ **免运维** - 无需管理服务器

---

## ⚠️ 注意事项

### 1. Upstash Redis 免费额度

- **存储**: 256 MB
- **请求**: 10,000 次/天
- **带宽**: 200 MB/天

对于个人爱情留言板来说，免费额度完全够用！

### 2. 数据迁移

如果你之前用的是文件系统版本，已有留言数据在 `data/messages.json`，需要手动迁移：

```bash
# 使用 Node.js 脚本迁移（需要先配置环境变量）
node << 'EOF'
const { Redis } = require("@upstash/redis")
const fs = require("fs")

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

const messages = JSON.parse(fs.readFileSync("data/messages.json"))

;(async () => {
  for (const msg of messages.reverse()) {
    await redis.lpush("love_messages", msg)
  }
  console.log(`迁移完成！共 ${messages.length} 条留言`)
})()
EOF
```

### 3. 环境变量安全

- **不要** 把 `.env` 文件提交到 Git
- **务必** 通过 Cloudflare Dashboard 或 Wrangler CLI 配置环境变量
- `.env.example` 只是示例，不包含真实凭证

---

## 🐛 常见问题

### Q: 部署后显示 500 错误？

**A:** 检查环境变量是否正确配置：
1. 登录 Cloudflare Dashboard
2. 进入 Pages 项目 → Settings → Environment variables
3. 确认 `KV_REST_API_URL` 和 `KV_REST_API_TOKEN` 已配置

### Q: 留言无法保存？

**A:** 检查 Upstash Redis 是否正常：
1. 登录 [Upstash Console](https://console.upstash.com/)
2. 进入数据库详情页
3. 在 **Data Browser** 中查看 `love_messages` 键

### Q: 构建失败？

**A:** 确保 Node.js 版本 >= 20：
```bash
node -v  # 应该显示 v20.x.x 或更高
```

在 Cloudflare Pages 环境变量中添加：
```
NODE_VERSION = 20
```

### Q: 本地开发如何测试？

**A:** 创建 `.env.local` 文件：
```bash
cp .env.example .env.local
# 编辑 .env.local，填入真实的 Upstash 凭证
npm run dev
```

---

## 📞 获取帮助

- **Cloudflare Pages 文档**: https://developers.cloudflare.com/pages/
- **Upstash Redis 文档**: https://docs.upstash.com/redis
- **Next.js on Cloudflare**: https://github.com/cloudflare/next-on-pages

---

**部署成功后，记得分享你的爱情留言板链接给 TA 哦！💕**
