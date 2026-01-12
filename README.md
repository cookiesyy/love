# 💕 花不会落，心之所向 - 爱情留言板

> 记录我们的爱情故事 - 用倒计时见证相识的每一天，用便签墙留下心动的每一刻

一个浪漫的爱情记录网站，包含相爱天数计时、未来承诺倒计时、音乐播放器和留言板功能。

## ✨ 功能特性

- 📅 **相爱计时器** - 记录从初见到现在的每一天
- ⏰ **承诺倒计时** - 期待未来的约定时刻
- 🎵 **音乐播放器** - 上传你们最爱的歌曲，循环播放
- 📝 **便签留言墙** - 留下彼此的心声和悄悄话
- 🎨 **精美 UI** - 渐变背景、浮动爱心动画、照片墙展示
- 📱 **响应式设计** - 完美适配手机和电脑

## 🛠 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **组件**: shadcn/ui
- **图标**: Lucide React
- **字体**: Geist (Google Fonts)
- **数据存储**: Upstash Redis (云数据库)
- **部署**: Vercel / Cloudflare Pages

## 📦 本地开发

### 前置要求

- Node.js 18.17 或更高版本
- npm / pnpm / yarn

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/cookiesyy/love-message-board.git
cd love-message-board

# 2. 安装依赖
npm install
# 或
pnpm install

# 3. 启动开发服务器
npm run dev
# 或
pnpm dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

### 构建生产版本

```bash
npm run build
npm start
```

## 🚀 部署教程

### 🔥 方式零：Cloudflare Pages 部署（全球加速，推荐）

**✨ 最新支持！本项目已完全适配 Cloudflare Pages！**

Cloudflare Pages 提供：
- 🌍 全球 300+ 边缘节点，访问速度极快
- 🆓 免费额度超大（无限带宽）
- 🔒 自动 HTTPS 证书
- ⚡ 自动扩容，应对高并发

**📖 详细教程请查看：[CLOUDFLARE_DEPLOY.md](./CLOUDFLARE_DEPLOY.md)**

快速开始：
```bash
# 1. 安装依赖
npm install

# 2. 构建项目
npm run pages:build

# 3. 部署到 Cloudflare Pages
npx wrangler pages deploy .vercel/output/static
```

**注意：** 需要先在 [Upstash](https://console.upstash.com/) 创建 Redis 数据库并配置环境变量。

---

### 方式一：Vercel 部署（传统方式）

Vercel 是 Next.js 官方推荐的部署平台，一键部署，零配置。

#### Step 1: 注册 Vercel

访问 [vercel.com](https://vercel.com) 注册账号（推荐使用 GitHub 登录）

#### Step 2: 导入项目

1. 点击 **Add New** → **Project**
2. 选择 **Import Git Repository**
3. 选择你的 `love-message-board` 仓库

#### Step 3: 配置项目

```
Framework Preset: Next.js
Root Directory: ./ (保持默认)
Build Command: npm run build (自动检测)
Output Directory: .next (自动检测)
Install Command: npm install (自动检测)
```

#### Step 4: 环境变量（可选）

本项目无需额外环境变量即可运行。

如需配置自定义域名或分析工具，可在 Vercel 控制台添加环境变量。

#### Step 5: 部署

点击 **Deploy** 按钮，等待 1-2 分钟，部署完成！

你会得到一个 `.vercel.app` 的域名，比如：
```
https://love-message-board-xxx.vercel.app
```

#### 自定义域名（可选）

1. 在项目设置中点击 **Domains**
2. 添加你的域名（如 `love.example.com`）
3. 按照提示配置 DNS 记录

---

### 方式二：Netlify 部署

#### Step 1: 注册 Netlify

访问 [netlify.com](https://netlify.com) 注册账号

#### Step 2: 连接 GitHub

点击 **Add new site** → **Import an existing project** → 选择 GitHub

#### Step 3: 配置构建设置

```bash
Build command: npm run build
Publish directory: .next
```

#### Step 4: 部署

点击 **Deploy site**

---

### 方式三：Docker 部署

```dockerfile
# Dockerfile
FROM node:20-alpine AS base

# 安装依赖
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install

# 构建项目
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 运行项目
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

构建并运行：

```bash
docker build -t love-message-board .
docker run -p 3000:3000 love-message-board
```

---

### 方式四：VPS 服务器部署

#### 使用 PM2 守护进程

```bash
# 1. 连接服务器
ssh user@your-server-ip

# 2. 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. 克隆项目
git clone https://github.com/cookiesyy/love-message-board.git
cd love-message-board

# 4. 安装依赖
npm install

# 5. 构建项目
npm run build

# 6. 安装 PM2
npm install -g pm2

# 7. 启动应用
pm2 start npm --name "love-board" -- start

# 8. 开机自启
pm2 startup
pm2 save
```

#### 配置 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name love.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🎨 自定义配置

### 修改日期

编辑 `app/page.tsx` 文件：

```typescript
const START_DATE = "2025-11-26"  // 相识日期
const PROMISE_DATE = "2027-11-26" // 承诺日期
const PAGE_TITLE = "花不会落，心之所向" // 页面标题
```

### 替换照片

将你的照片放到 `public/` 目录，然后在 `app/page.tsx` 中修改路径：

```typescript
<Image src="/your-photo.png" alt="描述" fill className="object-cover" />
```

### 修改预设音乐

编辑 `components/music-player.tsx` 中的 `PRESET_SONGS` 数组。

### 修改颜色主题

项目使用 Tailwind CSS，可以修改 `tailwind.config.js` 自定义颜色。

## 📁 项目结构

```
love-message-board/
├── app/
│   ├── api/messages/       # 留言板 API
│   │   └── route.ts
│   ├── layout.tsx          # 根布局
│   ├── page.tsx            # 主页面
│   └── globals.css         # 全局样式
├── components/
│   ├── music-player.tsx    # 音乐播放器
│   └── ui/                 # shadcn/ui 组件
├── public/                 # 静态资源
├── lib/                    # 工具函数
├── hooks/                  # 自定义 Hooks
└── package.json
```

## 🔧 常见问题

### Q: 本地开发正常，部署后样式丢失？
A: 检查 `next.config.mjs` 配置，确保没有错误地配置了 `output: 'export'`。

### Q: 图片无法显示？
A: 确保图片在 `public/` 目录下，引用路径以 `/` 开头。

### Q: 音乐无法播放？
A: 浏览器有自动播放策略限制，需要用户交互后才能播放。确保音乐文件 URL 可访问。

### Q: Hydration 错误？
A: 本项目已修复 `Math.random()` 导致的 hydration 问题。如遇其他问题，检查是否有服务端/客户端渲染不一致的代码。

## 📄 许可证

MIT License - 自由使用和修改

## 💝 致谢

- 设计灵感来自对爱情的热爱
- 技术支持：[Next.js](https://nextjs.org) | [Tailwind CSS](https://tailwindcss.com) | [shadcn/ui](https://ui.shadcn.com)

---

**By Me • For You** 💕
