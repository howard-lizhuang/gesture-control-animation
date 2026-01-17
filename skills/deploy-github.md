# GitHub部署Agent Skill

## 功能描述

这个agent skill专门用于将手势控制动画界面项目部署到GitHub仓库。它会自动化整个部署流程，包括仓库创建、文件上传、提交和推送操作。

## 使用方法

### 基本语法
```
/deploy-github [仓库名称] [GitHub用户名] [可选:描述]
```

### 参数说明
- `仓库名称`: 要创建的GitHub仓库名称
- `GitHub用户名`: 目标GitHub用户名或组织名
- `描述`: 仓库描述（可选）

### 示例用法
```
/deploy-github gesture-control-animation myusername
/deploy-github hand-gesture-controller myorg "一个基于摄像头的手势控制动画界面"
```

## 部署流程

1. **验证GitHub凭据**
   - 检查GitHub CLI是否已安装
   - 验证用户认证状态

2. **初始化Git仓库**
   - 初始化本地Git仓库
   - 添加所有项目文件

3. **创建GitHub仓库**
   - 使用GitHub CLI创建远程仓库
   - 设置仓库描述和可见性

4. **提交和推送**
   - 创建初始提交
   - 推送到GitHub远程仓库

5. **配置仓库**
   - 添加GitHub Pages设置
   - 创建README.md
   - 设置仓库主题

## 前置条件

### 系统要求
- Git 2.0+
- GitHub CLI (gh) 2.0+
- 有效的GitHub账户
- 网络连接

### 安装GitHub CLI

#### macOS
```bash
brew install gh
```

#### Windows
```bash
winget install GitHub.cli
# 或使用Chocolatey
choco install gh
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt install gh
```

### GitHub CLI认证
```bash
gh auth login
```

## 技能实现

该技能会执行以下操作：

1. **环境检查**
   - 验证Git和GitHub CLI安装
   - 检查认证状态

2. **项目准备**
   - 创建.gitignore文件
   - 优化文件结构
   - 准备部署配置

3. **仓库操作**
   - 初始化Git仓库
   - 添加远程仓库
   - 提交所有文件

4. **GitHub配置**
   - 启用GitHub Pages
   - 设置默认分支
   - 添加仓库标签

## 错误处理

### 常见错误及解决方案

1. **GitHub CLI未安装**
   ```
   错误: GitHub CLI未找到
   解决: 请先安装GitHub CLI (gh)
   ```

2. **认证失败**
   ```
   错误: GitHub认证失败
   解决: 请运行 'gh auth login' 重新认证
   ```

3. **仓库名称冲突**
   ```
   错误: 仓库已存在
   解决: 请使用不同的仓库名称
   ```

4. **网络连接问题**
   ```
   错误: 无法连接到GitHub
   解决: 请检查网络连接和防火墙设置
   ```

## 配置选项

### 环境变量
- `GITHUB_TOKEN`: GitHub个人访问令牌
- `GITHUB_USER`: 默认GitHub用户名
- `DEFAULT_BRANCH`: 默认分支名称（通常为main）

### 技能配置
```json
{
  "default_visibility": "public",
  "auto_enable_pages": true,
  "create_readme": true,
  "add_license": "MIT",
  "default_branch": "main"
}
```

## 安全注意事项

1. **令牌安全**
   - 不要在代码中硬编码GitHub令牌
   - 使用环境变量存储敏感信息
   - 定期轮换访问令牌

2. **仓库权限**
   - 确保有足够的权限创建仓库
   - 检查组织权限限制
   - 验证SSH密钥配置

3. **文件安全**
   - 检查.gitignore配置
   - 避免提交敏感文件
   - 验证文件权限设置

## 示例输出

### 成功部署
```
✅ GitHub部署成功完成！

📁 仓库信息:
   名称: gesture-control-animation
   所有者: myusername
   URL: https://github.com/myusername/gesture-control-animation
   可见性: 公开

🌐 GitHub Pages:
   状态: 已启用
   URL: https://myusername.github.io/gesture-control-animation

📊 提交信息:
   提交ID: a1b2c3d4
   文件数: 4
   大小: 15.2KB

🎉 下一步:
   1. 访问仓库查看项目
   2. 等待GitHub Pages构建完成
   3. 开始使用手势控制功能
```

### 部署失败
```
❌ GitHub部署失败

错误详情:
   类型: 认证错误
   消息: GitHub CLI未认证

建议解决方案:
   1. 运行 'gh auth login' 进行认证
   2. 检查网络连接
   3. 验证GitHub账户状态

如需帮助，请查看文档或联系技术支持。
```

## 扩展功能

### 高级选项
- **私有仓库**: 支持创建私有仓库
- **组织部署**: 部署到GitHub组织
- **团队协作**: 自动邀请团队成员
- **CI/CD配置**: 添加GitHub Actions工作流

### 自定义配置
- **仓库模板**: 使用自定义仓库模板
- **标签管理**: 自动添加仓库标签
- **主题设置**: 配置GitHub Pages主题
- **域名配置**: 设置自定义域名

## 维护和更新

### 版本控制
- 技能版本: v1.0.0
- 兼容性: GitHub CLI v2.0+
- 更新频率: 根据需要更新

### 支持的平台
- GitHub.com
- GitHub Enterprise Server
- GitHub AE (Amazon Elastic)

## 故障排除

### 调试模式
启用详细日志输出：
```bash
export DEBUG_GITHUB_DEPLOY=true
/deploy-github [参数]
```

### 日志文件
部署日志保存在：
```
~/.github-deploy/logs/
├── deploy-2024-01-17.log
├── error-2024-01-17.log
└── success-2024-01-17.log
```

## 贡献指南

欢迎为这个技能贡献代码！

1. Fork项目仓库
2. 创建功能分支
3. 提交更改
4. 创建Pull Request

## 许可证

MIT License - 详见LICENSE文件

---

**注意**: 使用此技能需要有效的GitHub账户和网络连接。请确保遵守GitHub的服务条款和使用政策。