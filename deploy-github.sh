#!/bin/bash

# GitHub部署脚本
# 用于将手势控制动画界面项目部署到GitHub

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查依赖
check_dependencies() {
    log_info "检查系统依赖..."
    
    # 检查Git
    if ! command -v git &> /dev/null; then
        log_error "Git未安装。请先安装Git。"
        exit 1
    fi
    
    # 检查GitHub CLI
    if ! command -v gh &> /dev/null; then
        log_error "GitHub CLI未安装。请先安装GitHub CLI (gh)。"
        log_info "安装方法:"
        log_info "  macOS: brew install gh"
        log_info "  Windows: winget install GitHub.cli"
        log_info "  Linux: sudo apt install gh"
        exit 1
    fi
    
    log_success "所有依赖检查通过。"
}

# 检查GitHub认证
check_github_auth() {
    log_info "检查GitHub认证状态..."
    
    if ! gh auth status &> /dev/null; then
        log_error "GitHub CLI未认证。"
        log_info "请运行以下命令进行认证:"
        log_info "  gh auth login"
        exit 1
    fi
    
    local github_user=$(gh api user --jq '.login')
    log_success "已认证为GitHub用户: $github_user"
}

# 初始化Git仓库
init_git_repo() {
    log_info "初始化Git仓库..."
    
    if [ ! -d ".git" ]; then
        git init
        log_success "Git仓库初始化完成。"
    else
        log_warning "Git仓库已存在，跳过初始化。"
    fi
}

# 创建.gitignore文件
create_gitignore() {
    log_info "创建.gitignore文件..."
    
    cat > .gitignore << 'EOF'
# 系统文件
.DS_Store
Thumbs.db

# 编辑器文件
.vscode/
.idea/
*.swp
*.swo

# 日志文件
*.log
logs/

# 临时文件
tmp/
temp/

# Node.js (如果将来添加)
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# 环境变量
.env
.env.local
.env.*.local
EOF
    
    log_success ".gitignore文件创建完成。"
}

# 添加文件到Git
add_files_to_git() {
    log_info "添加文件到Git..."
    
    git add .
    git add .gitignore
    
    log_success "文件已添加到Git暂存区。"
}

# 创建初始提交
create_initial_commit() {
    log_info "创建初始提交..."
    
    git commit -m "🎉 初始提交: 手势控制动画界面

✨ 功能特性:
- 实时摄像头手势识别
- 动态动画控制
- 响应式界面设计
- 性能监控面板

🛠️ 技术栈:
- HTML5 + CSS3 + JavaScript
- MediaPipe手部追踪
- WebRTC摄像头访问

📝 部署信息:
- 部署时间: $(date)
- 部署脚本: GitHub Deploy Agent Skill"
    
    log_success "初始提交创建完成。"
}

# 创建GitHub仓库
create_github_repo() {
    local repo_name="$1"
    local description="$2"
    local visibility="${3:-public}"
    
    log_info "创建GitHub仓库: $repo_name"
    
    # 检查仓库是否已存在
    if gh repo view "$repo_name" &> /dev/null; then
        log_warning "仓库 '$repo_name' 已存在，将使用现有仓库。"
    else
        # 创建新仓库
        gh repo create "$repo_name" \
            --description "$description" \
            --visibility "$visibility" \
            --source=. \
            --remote=origin \
            --push
        
        log_success "GitHub仓库创建完成。"
    fi
}

# 推送到GitHub
push_to_github() {
    local repo_name="$1"
    
    log_info "推送到GitHub..."
    
    # 添加远程仓库（如果不存在）
    if ! git remote get-url origin &> /dev/null; then
        local github_user=$(gh api user --jq '.login')
        git remote add origin "https://github.com/$github_user/$repo_name.git"
    fi
    
    # 推送到GitHub
    git push -u origin main || git push -u origin master
    
    log_success "代码已推送到GitHub。"
}

# 启用GitHub Pages
enable_github_pages() {
    local repo_name="$1"
    
    log_info "启用GitHub Pages..."
    
    # 检查gh cli版本是否支持pages命令
    if gh pages &> /dev/null; then
        gh pages create --source main --path /
        log_success "GitHub Pages已启用。"
    else
        log_warning "当前GitHub CLI版本不支持Pages命令，请手动在仓库设置中启用。"
    fi
}

# 获取仓库信息
get_repo_info() {
    local repo_name="$1"
    local github_user=$(gh api user --jq '.login')
    
    log_info "获取仓库信息..."
    
    local repo_url="https://github.com/$github_user/$repo_name"
    local pages_url="https://$github_user.github.io/$repo_name"
    
    echo "📁 仓库信息:"
    echo "   名称: $repo_name"
    echo "   所有者: $github_user"
    echo "   URL: $repo_url"
    echo "   可见性: 公开"
    echo ""
    echo "🌐 GitHub Pages:"
    echo "   URL: $pages_url"
    echo "   状态: 构建中（可能需要几分钟）"
}

# 主函数
main() {
    local repo_name="$1"
    local github_user="$2"
    local description="${3:-一个基于摄像头的手势控制动画界面，支持实时手势识别和动画控制}"
    
    # 参数验证
    if [ -z "$repo_name" ]; then
        log_error "请提供仓库名称。"
        echo "用法: $0 <仓库名称> [GitHub用户名] [描述]"
        exit 1
    fi
    
    # 显示部署信息
    echo "🚀 GitHub部署开始"
    echo "=================="
    echo "仓库名称: $repo_name"
    echo "描述: $description"
    echo "=================="
    echo ""
    
    # 执行部署步骤
    check_dependencies
    check_github_auth
    init_git_repo
    create_gitignore
    add_files_to_git
    create_initial_commit
    create_github_repo "$repo_name" "$description"
    push_to_github "$repo_name"
    enable_github_pages "$repo_name"
    
    # 显示成功信息
    echo ""
    echo "✅ GitHub部署成功完成！"
    echo ""
    get_repo_info "$repo_name"
    echo ""
    echo "🎉 下一步:"
    echo "   1. 访问仓库查看项目"
    echo "   2. 等待GitHub Pages构建完成"
    echo "   3. 开始使用手势控制功能"
}

# 错误处理
trap 'log_error "部署过程中发生错误，请检查上面的错误信息。"; exit 1' ERR

# 执行主函数
main "$@"