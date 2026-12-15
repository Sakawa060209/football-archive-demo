# 世界足球像素收藏图鉴 · Demo V0.2

[在线试玩](https://sakawa060209.github.io/football-archive-demo/) · [梅西的生涯卡册](https://sakawa060209.github.io/football-archive-demo/#profile/player_000001) · [C 罗的曼联卡](https://sakawa060209.github.io/football-archive-demo/#profile/card_000002_club_manchester_united) · [全部卡片](https://sakawa060209.github.io/football-archive-demo/#cards)

收集 120 名球员效力过的 385 家一线队俱乐部和 49 支成年国家队。共 840 张独立卡片，其中俱乐部卡 718 张，国家队卡 122 张。球员的主要国籍覆盖 47 个国家和地区。可以免费单抽、十连，或下载仓库并解压，双击 `index.html` 离线游玩。

![游戏首页](docs/home.webp)

## 从哪儿开始

- **球员图鉴** 支持中文、英文、别名、位置、年代、职业状态和收藏筛选。点进球员后，在生涯卡册切换球队。未收录的卡允许预览，抽到后才计入进度。
- **俱乐部图鉴与国家队图鉴** 分开统计。已有阿根廷梅西时，巴塞罗那梅西仍需独立收集。选择球队可查看该队全部收录球员和持有进度。
- **全部卡片** 可以按球员或队名搜索。新球员、新卡片和重复卡分别显示 NEW PLAYER、NEW CARD 和 DUPLICATE。重复卡累加到原卡。
- **世界随机** 每次先等概率选一位球员，再等概率选他的任意一张球队卡。当前每位球员出现概率都是 1/120。梅西有 4 张卡，单张概率为 1/480。稀有度仅用于展示和统计。
- **新卡探索** 等概率抽取尚未持有的卡，不会重复。只剩 3 张时十连只开出 3 张。更多卡池可选择俱乐部卡、国家队卡、全卡等概率，这三种模式都可以重复。

## 统计范围与资料缺口

![梅西档案](docs/profile.webp)

每名球员在每支球队只有一张卡。租借和重返同队会保留多段履历，在同一张卡内汇总。入选条件是有成年一线队履历或代表成年国家队。青年、预备梯队、奥运队、地区代表队及室内足球记录已排除。球员签约后没在联赛出场也可能有记录。

- 资料快照截至 2025 年底，星号表示该段履历截至快照仍在持续。持续中的跨年联赛采用截至 2024–25 赛季的完整数据。2025 年下半年才加盟的跨年联赛球员，缺少完整赛季数据时显示待核。
- 俱乐部统计国内联赛，按来源履历包含部分地区联赛。巴萨梅西为 520 场 474 球，杯赛和洲际比赛未计入。C 罗在曼联的两段英超合计 236 场 103 球，可参考[英超官方资料](https://www.premierleague.com/en/news/2915108)。
- 国家队记录包括成年国际友谊赛，按来源的代表队出场口径统计。赛事与荣誉为节选。球队卡只列本队数据，球员档案和荣誉页列全生涯资料。任一效力段数据不全时，对应合计显示待核。目前有 13 张卡缺少完整出场和进球数据。
- 卡面使用风格化静态像素插画。重点球员采用不同年龄、发型和胡须。球衣为代表款或队色示意，19 支球队采用中性示意配色。623 张卡标有号码，403 张附号码记录链接，其余为示意。其余 217 张卡号码待核。各队使用情况可在「球队卡」页查看。
- [球队资料](data/clubs.json) 按队列出可用队徽的原始文件页、作者、页面许可标记和适用年份。61 张卡使用与代表年份相符的队徽素材。缺少适用素材或图片未加载时显示文字简称。队徽仅用于识别对应球队。本项目为非官方球迷作品。

## 游玩进度

存档保存在当前浏览器。切换设备、浏览器、文件位置或在线地址前，请先在设置中导出 JSON 备份。导入时会校验版本、抽卡历史、队伍范围、计数、时间和成就，确认后替换。

- 首次启动会检查 `world-football-archive:v1`。旧球员按原代表队映射到一张国家队卡，保留重复次数、首次和最近获得时间、历史、成就与偏好。旧版全图鉴额外获得「初代收藏家」。原 V1 键保留。
- 新版使用 `world-football-archive:v2`，以 `ownedCards` 按卡片 ID 计数。历史每 256 批单独存储，导出时合为完整文件。先写入存档再显示抽卡结果。浏览器存储空间不足时会提示保存失败。
- 每批记录包含 `catalogVersion`，按当时的卡池重放。扩充后可继续收集新增卡片，过往成就及旧卡池尾包保留。

## 维护与测试

| 文件 | 用途 |
| --- | --- |
| [players.json](data/players.json) | 球员身份、档案、全部关联卡 ID 和来源 |
| [clubs.json](data/clubs.json) | 一线队及国家队、队名别名、球衣配色和队徽资料 |
| [cards.json](data/cards.json) | 独立卡、效力区间、统计口径、赛事、号码与人物配置 |
| [manifests.json](data/manifests.json) | 各版卡池快照。首版记录旧球员对应的国家队卡 ID |
| [build-portraits.cjs](tools/build-portraits.cjs) | 由透明头像、队服、号码、姿态和配饰生成 96 × 128 静态人物 |
| [build.cjs](tools/build.cjs) | 校验关联并生成浏览器索引和分组档案，双击也能加载 |
| [game.js](js/game.js) | 抽卡、收藏、统计、搜索、成就、迁移与校验 |

使用 Node.js 22 或更高版本。运行游戏无需安装依赖。修改规则或数据后，保留已有 ID 和卡片排序。扩充卡池时在 `manifests.json` 末尾追加一个版本和完整 ID 列表，并更新构建脚本内的版本。若修改画面配置，先重新生成静态人物。发布前更新页面和档案脚本的资源版本号。

```sh
npm install --no-save pngjs playwright
node tools/build-portraits.cjs
node tools/build.cjs
node --test tests/archive.test.cjs
node tests/browser.cjs
```

浏览器测试默认使用本机 Edge，也可设置环境变量 `BROWSER_CHANNEL=chrome`。向脚本传入站点 URL 可验证线上部署。测试使用临时浏览器环境。

## 素材与数据来源

- 头像及分层合成见 [V0.2 人物制作说明](docs/portraits.md)，夜场、卡框和图标见[美术制作说明](docs/art.md)。初版人物资源与 `tools/kits.cjs` 留作旧版参考。
- 球员和球队资料主要根据英文维基百科各条目整理，做了中文翻译、范围筛选、日期截取、合并与汇总。原条目与贡献者见球员表的 `sources` 和球队表的 `source`。相关内容采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可。各队徽另见球队表的独立文件来源和许可记录。
- 球衣号码来源参见每张卡的 `numberSource`。
- 惯用脚参考 [Transfermarkt 球员数据集](https://www.kaggle.com/datasets/davidcariboo/player-scores)，通过姓名和生日匹配。梅西另参考[巴塞罗那俱乐部档案](https://www.fcbarcelona.com/en/card/2214377/leo-messi)及 [Sofascore](https://www.sofascore.com/football/player/lionel-messi/12994)。
- 像素字体使用 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，详见 [OFL](assets/fonts/OFL.txt)。旗帜主要使用 [flag-icons](https://github.com/lipis/flag-icons)，详见 [MIT 许可](assets/flags/LICENSE.txt)。
