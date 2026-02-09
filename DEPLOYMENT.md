# HK Enterprise Invoice Generator 部署文档

本文档提供本地和AWS服务器的完整部署指南。

## 目录

- [环境要求](#环境要求)
- [本地部署](#本地部署)
- [AWS服务器部署](#aws服务器部署)
- [Nginx Proxy Manager 配置](#nginx-proxy-manager-配置)
- [故障排查](#故障排查)

---

## 环境要求

### 必需软件

- **Node.js**: 18.x 或更高版本
- **npm**: 随 Node.js 自动安装
- **Git**: 用于代码版本控制

### 检查环境

```bash
# 检查 Node.js 版本
node --version

# 检查 npm 版本
npm --version

# 检查 Git 版本
git --version
```

---

## 本地部署

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd hk-enterprise-invoice-generator
```

### 2. 安装依赖

```bash
npm install
```

### 3. 开发模式运行

```bash
npm run dev
```

访问 `http://localhost:3000` 查看应用。

### 4. 生产构建

```bash
npm run build
```

构建产物将生成在 `dist/` 目录中。

### 5. 本地预览生产构建

```bash
npm run preview
```

访问 `http://localhost:4173` 预览生产版本。

### 6. 本地使用 Python 快速预览

```bash
# 进入构建目录
cd dist

# 使用 Python 3
python3 -m http.server 8000

# 访问 http://localhost:8000
```

---

## AWS服务器部署

### 前提条件

- 已有 AWS EC2 实例
- 已安装 Nginx Proxy Manager
- 服务器已配置安全组（开放 80、443、8080 端口）

### 1. 连接到AWS服务器

```bash
# 使用 SSH 连接
ssh -i <your-key.pem> ubuntu@<your-aws-ip>

# 或使用用户名 ubuntu/ec2-user
ssh ubuntu@<your-aws-ip>
```

### 2. 安装 Node.js

```bash
# 更新系统
sudo apt update

# 安装 Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node --version
npm --version
```

### 3. 克隆项目

```bash
# 如果已配置 Git
git clone <your-repo-url> /opt/hk-invoice-generator
cd /opt/hk-invoice-generator

# 或者上传本地构建的 dist 目录
# 在本地执行:
# scp -r -i <your-key.pem> dist ubuntu@<your-aws-ip>:/opt/hk-invoice-generator/
```

### 4. 安装依赖并构建

```bash
cd /opt/hk-invoice-generator

# 安装依赖
npm install

# 生产构建
npm run build
```

### 5. 验证构建产物

```bash
ls -la dist/
# 应该看到 index.html, assets/ 等文件
```

### 6. 设置文件权限

```bash
# 确保目录可读
sudo chmod -R 755 /opt/hk-invoice-generator/dist

# 确保 Nginx 用户有读取权限
sudo chown -R www-data:www-data /opt/hk-invoice-generator/dist
```

### 7. 创建 PM2 配置（可选 - 用于进程管理）

如果需要在服务器上开发或运行开发服务器：

```bash
# 全局安装 PM2
sudo npm install -g pm2

# 创建 PM2 配置文件 ecosystem.config.cjs
cat > ecosystem.config.cjs << 'EOF'
module.exports = {
  apps: [{
    name: 'hk-invoice-dev',
    script: 'npm',
    args: 'run dev',
    cwd: '/opt/hk-invoice-generator',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'development'
    }
  }]
};
EOF

# 启动应用（仅用于开发）
# pm2 start ecosystem.config.cjs

# 设置开机自启
# pm2 startup
# pm2 save
```

**注意**: 对于纯静态网站（生产环境），只需要构建后的 `dist` 目录，不需要运行 PM2。

---

## Nginx Proxy Manager 配置

### Nginx Proxy Manager 概述

Nginx Proxy Manager 是一个基于 Web 的 Nginx 管理工具，运行在以下端口：
- **80**: 公共 HTTP 端口
- **443**: 公共 HTTPS 端口
- **81**: 管理界面（访问 `http://<your-aws-ip>:81`）

### 配置步骤

#### 1. 登录 Nginx Proxy Manager

访问 `http://<your-aws-ip>:81`

默认凭证（首次登录后请修改）:
- 邮箱: `admin@example.com`
- 密码: `changeme`

#### 2. 创建 Host

点击 **"Proxy Hosts"** → **"Add Proxy Host"**

#### 3. 配置 Proxy Host

填写以下信息：

| 配置项 | 值 |
|--------|-----|
| **Domain Names** | `invoice.yourdomain.com` (你的域名) |
| **Scheme** | `http` |
| **Forward Hostname / IP** | `127.0.0.1` 或服务器内网IP |
| **Forward Port** | `8080` (或其他可用端口) |
| **Block Common Exploits** | ✅ 勾选 |
| **Websockets Support** | ❌ 不需要 |

#### 4. 配置静态文件服务（推荐方式）

对于纯静态网站，推荐使用 **Static Files** 而非 Proxy：

点击 **"Static Files"** → **"Add Static File Host"**

| 配置项 | 值 |
|--------|-----|
| **Domain Names** | `invoice.yourdomain.com` |
| **Root Path** | `/opt/hk-invoice-generator/dist` |
| **Index File** | `index.html` |
| **Enable HTTPS** | ✅ 勾选 |
| **Force SSL** | ✅ 勾选 |
| **HTTP/2 Support** | ✅ 勾选 |

#### 5. 配置 SSL 证书

在同一个配置页面中：

- **SSL Certificate**: 选择你的证书
  - 如果有 Let's Encrypt 证书: 选择 `Let's Encrypt`
  - 点击 **"Force SSL"** 和 **"HTTP/2 Support"**

#### 6. 自定义配置（可选）

如果需要自定义 Nginx 配置，在 **"Advanced"** 选项卡中添加：

```nginx
# 启用 gzip 压缩
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;

# 缓存静态资源
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# SPA 路由支持
location / {
    try_files $uri $uri/ /index.html;
}
```

#### 7. 保存配置

点击 **"Save"** 保存配置。

### 使用 Docker 运行简单的静态服务器（可选）

如果 Nginx Proxy Manager 的 Static Files 功能不可用，可以运行一个简单的 HTTP 服务器：

```bash
# 使用 nginx 镜像
docker run -d \
  --name hk-invoice-static \
  -p 8080:80 \
  -v /opt/hk-invoice-generator/dist:/usr/share/nginx/html:ro \
  nginx:alpine

# 验证
curl http://localhost:8080
```

然后在 Nginx Proxy Manager 中配置 Proxy Host 指向 `127.0.0.1:8080`。

---

## 域名和 DNS 配置

### 1. 配置 DNS 记录

在你的域名提供商（如 Cloudflare, Namecheap, GoDaddy）中添加 A 记录：

```
类型: A
名称: invoice (或你想要的子域名)
值: <your-aws-ip>
TTL: 300 (或默认)
```

### 2. 等待 DNS 传播

DNS 传播通常需要几分钟到几小时不等，可以使用以下命令检查：

```bash
# 检查 DNS 解析
dig invoice.yourdomain.com

# 或使用 nslookup
nslookup invoice.yourdomain.com
```

---

## 自动化部署脚本

### 部署脚本 (deploy.sh)

创建 `/opt/hk-invoice-generator/deploy.sh`:

```bash
#!/bin/bash

set -e

echo "🚀 开始部署 HK Enterprise Invoice Generator..."

# 1. 拉取最新代码
echo "📥 拉取最新代码..."
git pull origin main

# 2. 安装依赖
echo "📦 安装依赖..."
npm install

# 3. 构建
echo "🔨 构建项目..."
npm run build

# 4. 设置权限
echo "🔐 设置文件权限..."
sudo chmod -R 755 /opt/hk-invoice-generator/dist
sudo chown -R www-data:www-data /opt/hk-invoice-generator/dist

echo "✅ 部署完成!"
```

设置执行权限：

```bash
chmod +x /opt/hk-invoice-generator/deploy.sh
```

### 使用部署脚本

```bash
# 执行部署
sudo /opt/hk-invoice-generator/deploy.sh
```

---

## CI/CD 自动化（可选）

### GitHub Actions 示例

创建 `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
    - name: Checkout code
      uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'

    - name: Install dependencies
      run: npm install

    - name: Build
      run: npm run build

    - name: Deploy to AWS
      uses: appleboy/ssh-action@master
      with:
        host: ${{ secrets.AWS_HOST }}
        username: ubuntu
        key: ${{ secrets.AWS_SSH_KEY }}
        script: |
          cd /opt/hk-invoice-generator
          git pull origin main
          npm install
          npm run build
          sudo chmod -R 755 dist/
          sudo chown -R www-data:www-data dist/
```

在 GitHub 仓库设置中添加 Secrets：
- `AWS_HOST`: 你的 AWS 服务器 IP
- `AWS_SSH_KEY`: SSH 私钥内容

---

## 故障排查

### 1. 构建失败

```bash
# 清除缓存重新安装
rm -rf node_modules package-lock.json
npm install

# 清除 Vite 缓存
rm -rf .vite dist
npm run build
```

### 2. 静态资源 404

检查 Nginx 配置中的 root 路径是否正确指向 `/opt/hk-invoice-generator/dist`

### 3. 路由刷新后 404

在 Nginx 配置中添加 try_files：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 4. HTTPS 证书问题

确保：
- DNS 记录已正确配置
- 80 端口可访问（Let's Encrypt 需要验证）
- Nginx Proxy Manager 能访问外部网络

### 5. 权限问题

```bash
# 检查文件权限
ls -la /opt/hk-invoice-generator/dist

# 修复权限
sudo chmod -R 755 /opt/hk-invoice-generator/dist
sudo chown -R www-data:www-data /opt/hk-invoice-generator/dist
```

### 6. 查看应用日志

如果使用 PM2：

```bash
pm2 logs hk-invoice-dev
pm2 status
```

查看 Nginx 日志：

```bash
# Nginx Proxy Manager 日志通常在
sudo tail -f /data/logs/default.log
sudo tail -f /data/logs/error.log
```

---

## 维护建议

### 1. 定期更新

```bash
# 更新依赖
npm update

# 安全审计
npm audit fix
```

### 2. 备份

```bash
# 备份源代码
tar -czf hk-invoice-backup-$(date +%Y%m%d).tar.gz /opt/hk-invoice-generator

# 上传到 S3 (可选)
aws s3 cp hk-invoice-backup-*.tar.gz s3://your-backup-bucket/
```

### 3. 监控

- 监控服务器 CPU/内存使用
- 设置磁盘空间告警
- 定期检查 SSL 证书有效期

---

## 附录

### 项目结构

```
hk-enterprise-invoice-generator/
├── App.tsx              # 主应用组件
├── components/          # React 组件
│   ├── InvoiceForm.tsx  # 发票表单
│   └── InvoicePreview.tsx # 发票预览
├── services/            # 服务层
│   └── pdfService.ts    # PDF 生成服务
├── types.ts             # TypeScript 类型定义
├── constants.ts         # 常量定义
├── package.json         # 项目配置
├── vite.config.ts       # Vite 配置
└── dist/                # 构建输出目录
```

### 有用的链接

- [Nginx Proxy Manager 官方文档](https://nginxproxymanager.com/)
- [Vite 部署指南](https://vitejs.dev/guide/build.html)
- [React 部署最佳实践](https://react.dev/learn/react-developer-tools)

---

## 支持

如有问题，请联系开发团队或提交 Issue。
