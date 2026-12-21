# dongdong17254.github.io
My personal progress diary website

## 使用方法

网页可记录待办、专注、文献、学习笔记和生活。电脑自动计时需要配套 Windows 程序和同一 Microsoft 账号的 OneDrive。主页和专注自习室会显示自动计时的读取状态。实际同步速度取决于 OneDrive。

## 运行和部署

静态 HTML 与 JavaScript 使用 localForage 和 MSAL。无需编译。可用 `npx --yes http-server . -a 127.0.0.1 -p 5500` 启动，在浏览器访问 http://localhost:5500 。发布时将 index.html 和 diary-focus.js 一同提交，执行 `git push origin main`，由 GitHub Pages 发布。

## 测试

用 `node --check diary-focus.js` 检查语法。使用隔离测试账号核对重复刷新、手动重叠、跨午夜、退出登录和手机窄屏。不要把日记文件或访问凭据提交到公开仓库。

## 搜索记录

查阅了 [skills.sh](https://skills.sh/othmanadi/planning-with-files/planning-with-files) 的分阶段规划方法和 [ActivityWatch 的前台与空闲检测](https://github.com/ActivityWatch/docs/blob/master/src/watchers.rst)。采用分开检测前台进程与空闲时间的做法，不记录标题或网址。同步复用 [OneDrive 应用文件夹](https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder)，无需另建服务。

## 功能进度

已支持手动计时、电脑时段只读同步、重叠扣除、时间轴和分类统计。当前只支持单台电脑写入独立计时文件，多电脑同时写入未实现。
