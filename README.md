# dongdong17254.github.io
My personal progress diary website

## 使用方法

网页可记录待办、专注、文献、学习笔记和生活。电脑自动计时需要配套 Windows 程序和同一 Microsoft 账号的 OneDrive。主页和专注自习室会显示自动计时的读取状态。实际同步速度取决于 OneDrive。

## 学习主题

首页「专注时间轴」默认显示「学习主题」。电脑继续自动计时，未分配的时间放在「未归类」，不按休息间隔切分主题。

1. 在时间格上拖动选择一段，或点击单格。可连续选多段，再点一次单格即可取消它。每格 10 分钟，点「归类」后可以按分钟调整时间。
2. 查看选区内的软件和用时，输入新主题名或选择已有主题，再保存。只累计记录到的学习时间。重新框选后可以转到其他主题，或移回「未归类」。
3. 也可直接点「新建主题」。同一主题能跨日期使用，列表显示当天与累计时长。点击主题查看当天时段和软件用时，点「改名」一次修改所有日期显示的名称。

曾经起过名字的旧时段按保存的时间范围保留。主题和归类随日记本地保存、备份及同步到 OneDrive。部分旧手动计时没有暂停的具体时刻，选取其中一部分时，按所选时长占比分摊净学习时间。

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

切换到「分类汇总」可按软件或手动事项汇总，按用时从长到短排列。点开一项即可查看时段，并在右侧高亮。切换到「时间明细」按开始时间查看。相同软件间隔不足 5 分钟时合并显示，空档不计入时长。同一天、同一软件先按上述规则合并，有效时间合计满 30 秒才记入自动计时。短时段在本机内存中等待合并，未达标不写入 OneDrive。历史文件不改写，网页按同一规则展示，手动记录不受限制。热力图保留原始时段，每格 10 分钟，颜色越深表示这一格内使用时间越长。主题视图按主题着色，其他视图按软件或手动事项着色，颜色宽度按用时分配。

## 运行和部署

静态 HTML 与 JavaScript 使用 localForage 和 MSAL。无需编译。可用 `npx --yes http-server . -a 127.0.0.1 -p 5500` 启动，在浏览器访问 http://localhost:5500 。发布时将 index.html 和 diary-focus.js 一同提交，执行 `git push origin main`，由 GitHub Pages 发布。

## 测试

用 `node --check diary-focus.js` 检查语法。使用隔离测试账号核对重复刷新、手动重叠、跨午夜、退出登录和手机窄屏。不要把日记文件或访问凭据提交到公开仓库。

## 搜索记录

查阅了 [skills.sh](https://skills.sh/othmanadi/planning-with-files/planning-with-files) 的分阶段规划方法和 [ActivityWatch 的前台与空闲检测](https://github.com/ActivityWatch/docs/blob/master/src/watchers.rst)。采用分开检测前台进程与空闲时间的做法，不记录标题或网址。同步复用 [OneDrive 应用文件夹](https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder)，无需另建服务。

## 功能进度

已支持手动计时、电脑时段只读同步、重叠扣除、时间轴、手动框选与长期主题统计。当前只支持单台电脑写入独立计时文件，多电脑同时写入未实现。
