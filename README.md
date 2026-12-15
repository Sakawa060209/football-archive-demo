# 世界足球像素收藏图鉴

[打开游戏](https://sakawa060209.github.io/football-archive-demo/) · [预览梅西档案](https://sakawa060209.github.io/football-archive-demo/#profile/player_000001)

收集 6 大洲、47 个国家和地区的 120 位男足球员。点击卡片翻面，进入档案查看俱乐部、国家队经历和主要荣誉。首页展示的精选卡可以预览，完成抽取后才计入收藏。

![游戏首页](docs/home.webp)

## 玩法和存档

- 世界随机每抽独立，每位球员的概率都是 1/120，约 0.8333%。稀有度代表收藏分级。重复卡累计到对应球员的获得次数。
- 新球员探索从未收录球员中等概率抽取。剩余球员不足十人时，十连会抽完所余球员。
- 图鉴可按中英文名、别名、国籍、位置、年代、职业状态、收藏状态和稀有度查询。年代筛选覆盖与球员生涯相交的年代。
- 在统计中查看国家覆盖率和各类别进度。10 个成就随收藏自动解锁。
- 存档保存在当前浏览器的 localStorage，键名为 `world-football-archive:v1`。抽取时先保存再显示结果。在设置中导出 JSON 可以迁移设备或备份进度。导入会重放记录，校验编号、抽取模式、计数、时间及成就，通过校验后再确认替换。
- 本地文件、不同浏览器和 Pages 地址各自存储进度。清理站点数据前请先备份。

## 运行与开发

下载仓库并解压，双击 `index.html` 即可离线游玩。也可在项目根目录运行 `python -m http.server 8080`，访问 `http://localhost:8080`。GitHub Pages 使用 main 分支根目录。

| 文件 | 用途 |
| --- | --- |
| `data/players.json`、`data/countries.json` | 球员主数据、稳定 ID、国家和地区、来源 |
| `tools/build.cjs` | 生成浏览器索引和每 12 人一份的详情文件 |
| `tools/kits.cjs` | 将基础像素人物与球衣配色组合成通用立绘 |
| `js/game.js` | 随机抽取、搜索、成就、统计与存档校验 |
| `js/main.js` | 页面路由、抽卡弹窗、存储和交互 |
| `js/ui.js`、`js/pages.js` | 收藏卡、档案、图鉴和统计界面 |

修改资料后运行 `node tools/build.cjs`。保留既有 ID 和卡号，替换立绘只需更新素材路径。索引先加载，详情按分组加载，图鉴每页显示 24 张卡。项目已包含所有运行时资源。重新生成通用立绘时需要 pngjs，安装后运行 `node tools/kits.cjs`。

建议用 Node.js 22 或更新版本运行测试。

```sh
node --test tests/archive.test.cjs
npm install --no-save playwright
node tests/browser.cjs
```

浏览器测试默认使用本机 Edge，也可以设置环境变量 `BROWSER_CHANNEL=chrome`。向测试脚本传入站点 URL 可验证线上部署。每轮测试使用临时浏览器环境。

## 档案和美术

![梅西档案](docs/profile.webp)

职业状态、履历和荣誉采用截至 2025 年底的资料快照。带星号的年份表示统计截止点。国家和地区按球员主要代表队归类，历史代表队在生涯页保留原名。荣誉为节选，部分记录缺少身高、惯用脚、出场或进球数据。每位球员的来源可从档案页底部打开。

- 姓名、出生资料、生涯与荣誉主要整理自各球员的英文维基百科条目。各条目及贡献者见 [球员主数据](data/players.json) 的 sources 字段。条目采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可，整理时做了中文译名、日期截取与栏目筛选。
- 惯用脚参考 [Transfermarkt 球员数据集](https://www.kaggle.com/datasets/davidcariboo/player-scores)，通过姓名和生日匹配。梅西另参考[巴塞罗那俱乐部档案](https://www.fcbarcelona.com/en/card/2214377/leo-messi)及 [Sofascore](https://www.sofascore.com/football/player/lionel-messi/12994)。
- 24 张定制静态像素插画，另有 96 张通用人物卡，采用 12 个基础造型组合队服。俱乐部栏的盾牌是装饰图标。夜场、卡框和图标来自原创生成素材。[美术制作说明](docs/art.md)
- 像素字体使用 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，详见 [OFL](assets/fonts/OFL.txt)。旗帜主要使用 [flag-icons](https://github.com/lipis/flag-icons)，详见 [MIT 许可](assets/flags/LICENSE.txt)。
