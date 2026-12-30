# 智荟潇湘教育官网项目规范

## 版本管理与发布

- 今后所有官网版本修改统一在 GitHub 进行代码与资源版本管理。只向 `tanghongliang1024-boop/zhxxsite` 的 `source` 分支推送源码与获准同步的资源。
- GitHub Pages 不再维护。保留历史站点，不再同步文件、推送到 `main`、触发 Pages 部署或执行 Pages 上线验证。
- 正式官网仅发布到腾讯云独立服务器。向 GitHub 提交版本与官网上线是两个独立步骤。
- 不向 ChatGPT Sites 上传、保存或部署任何网站版本。

## 操作要求

1. 修改网站后运行 `node build.mjs` 和 `node --test test.mjs`，检查差异后使用 `git push origin source` 保存版本。
2. SSH 凭据、私有配置、独立服务器专用稿件及照片、部署包不得提交到 GitHub。
3. 发布官网时按 [README](README.md) 构建和测试独立服务器版本，保留已有专用图文。上线后在正式官网核对页面、链接和资源。
