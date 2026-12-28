# chizhiga.github.io




## 提交方法：





### 提交文件过程
<pre>
git add .
git commit -m"comment" # comment = comment
git push [a new branch]
</pre>

### 部署过程
推送到 `main` 分支后，GitHub Actions 会自动构建 Astro 网站并部署到 GitHub Pages。也可以在仓库的 **Actions** 页面手动运行 `Deploy Astro to GitHub Pages` 工作流。

首次部署前，请在仓库 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**。