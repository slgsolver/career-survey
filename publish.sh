#!/bin/bash

# Configuration
USER="slgsolver"
REPO="career-survey"

echo "🚀 开始部署问卷项目到 GitHub..."

# 1. 初始化 Git
if [ ! -d ".git" ]; then
    git init
    echo "✅ Git 初始化成功"
fi

# 2. 添加所有文件
git add .
git commit -m "部署职业和生活方式问卷：升级版"

# 3. 设置远程仓库 (强制覆盖原有设置以便更新)
git remote remove origin 2>/dev/null
git remote add origin https://github.com/slgsolver/career-survey.git
git branch -M main

# 4. 推送到 GitHub
echo "📤 正在上传代码到 GitHub (此时可能需要您输入密码或 Token)..."
git push -u origin main --force

echo "------------------------------------------------"
echo "🎉 上传完成！"
echo "请稍等 1 分钟，然后访问: https://slgsolver.github.io/career-survey/"
echo "------------------------------------------------"
