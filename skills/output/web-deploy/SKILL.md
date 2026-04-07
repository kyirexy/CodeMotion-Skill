---
name: web-deploy
description: >
  将生成的视频或演示文稿部署为网页。

  触发词：
  - "部署到网页"
  - "发布链接"
  - "网页分享"

  使用场景：
  - 视频网页托管
  - 演示文稿分享
  - 静态网站部署
---

# web-deploy

网页部署工作流。

## 部署方式

### Vercel 部署（推荐）

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署演示文稿
bash scripts/deploy.sh ./my-presentation/

# 部署视频
bash scripts/deploy.sh ./my-video/ --type=video
```

### 视频托管

```bash
# 部署视频到 Vercel
npx vercel deploy ./out/video.mp4
```

## 部署类型

| 类型 | 说明 | 适用 |
|------|------|------|
| HTML 演示 | 单文件 HTML | 幻灯片、演示 |
| 视频播放页 | 带播放器的页面 | 视频分享 |
| 交互式 | 支持用户输入 | Demo、展示 |

## 部署配置

```json
{
  "name": "my-video",
  "buildCommand": "npm run build",
  "outputDirectory": "./dist",
  "routes": [
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

## 分享链接

部署成功后会返回分享链接：

```
✓ Deployed to: https://my-video.vercel.app

分享链接有效期：
- Vercel: 永久有效（删除项目后失效）
- 建议：导入自己的 Vercel 账号以便长期管理
```

## 自定义域名

```bash
# 添加自定义域名
npx vercel domains add myvideo.com

# 配置 DNS
# 添加 CNAME 记录指向 cname.vercel-dns.com
```

## 参考资源

- [frontend-slides 部署脚本](../../../../.claude/skills/frontend-slides/scripts/deploy.sh)
- [Vercel 文档](https://vercel.com/docs)
