# dongdong17254.github.io
My personal progress diary website

## 使用方法

网页可记录待办、专注、文献、学习笔记和生活。电脑自动计时需要配套 Windows 程序和同一 Microsoft 账号的 OneDrive。主页和专注自习室会显示自动计时的读取状态。实际同步速度取决于 OneDrive。

## 学习主题

打开专注时间轴，默认显示学习主题。同一天内切换不同软件、穿插手动计时，间隔不足 10 分钟就归为一段，只累计实际学习时间。点击「起名」给这一段命名，之后可以改名。点击时段能查看每个软件或手动事项的用时，并在右侧高亮。切换日期可以给过去的时段起名。名称随日记本地保存、备份和同步到 OneDrive。

## 自动学习分类

Windows 端按前台应用识别 Codex、ChatGPT 客户端，在 Edge 和 Chrome 中仅匹配当前主页面的指定域名。切走时停止，连续 10 分钟无输入回退到最后一次操作。网页保留每个时段的真实时长，纪要和搜索把同一天同一软件间隔不足 5 分钟的自动记录合并显示。

| 类别 | 来源 |
|---|---|
| AI 辅助学习 | ChatGPT 网页与客户端、Gemini、Claude |
| AI 编程与科研 | Codex 客户端、codex.openai.com |
| 文献检索 | PubMed、Google Scholar |
| 文献阅读 | ScienceDirect、Nature、Springer |
| 文献翻译 | DeepL、Google 翻译 |
| 编程学习 | GitHub |

其他网页不计时。浏览器地址只在本机内存中用于域名判断，计时文件只包含固定标签、起止时间、版本及更新时间，不含网址、文档名或对话内容。

## 专注时间轴

默认按软件或手动事项汇总，按用时从长到短排列。点开一项即可查看时段，并在右侧高亮。切换到「时间明细」按开始时间查看。相同软件间隔不足 5 分钟时合并显示，空档不计入时长。同一天、同一软件先按上述规则合并，有效时间合计满 30 秒才记入自动计时。短时段在本机内存中等待合并，未达标不写入 OneDrive。历史文件不改写，网页按同一规则展示，手动记录不受限制。热力图保留原始时段，每格 10 分钟，颜色越深表示这一格内使用时间越长。多种颜色按各项实际用时占比分配。

## 运行和部署

静态 HTML 与 JavaScript 使用 localForage 和 MSAL。无需编译。可用 `npx --yes http-server . -a 127.0.0.1 -p 5500` 启动，在浏览器访问 http://localhost:5500 。发布时将 index.html 和 diary-focus.js 一同提交，执行 `git push origin main`，由 GitHub Pages 发布。

## 测试

用 `node --check diary-focus.js` 检查语法。使用隔离测试账号核对重复刷新、手动重叠、跨午夜、退出登录和手机窄屏。不要把日记文件或访问凭据提交到公开仓库。

## 搜索记录

查阅了 [skills.sh](https://skills.sh/othmanadi/planning-with-files/planning-with-files) 的分阶段规划方法和 [ActivityWatch 的前台与空闲检测](https://github.com/ActivityWatch/docs/blob/master/src/watchers.rst)。采用分开检测前台进程与空闲时间的做法，不记录标题或网址。同步复用 [OneDrive 应用文件夹](https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder)，无需另建服务。

## 功能进度

已支持手动计时、电脑时段只读同步、重叠扣除、时间轴和分类统计。当前只支持单台电脑写入独立计时文件，多电脑同时写入未实现。
