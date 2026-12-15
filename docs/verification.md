# V0.2.1 资料核对表

本轮保留 840 个卡片 ID、卡片顺序和 2025 年底的球队履历快照。打开档案的「球队卡」可以查看球衣号码、队徽和新增联赛统计的来源。

## 队徽

[球队表](../data/clubs.json) 的 crests 记录适用年份，identifier 记录识别球队用的标志。按卡片代表年份优先选用前者。以梅西的巴萨卡和马拉多纳的巴萨卡为例，前者匹配 2002 年以后的队徽，后者使用球队标识并提示未按年代匹配。图集中的 row 和 column 从 1 开始计数。

| 卡面展示 | 卡数 |
| --- | ---: |
| 按代表年份匹配队徽 | 145 |
| 仅作为球队标识 | 572 |
| 球队简称 | 123 |

巴萨、皇马、曼联等 267 家俱乐部及全部 49 支国家队有图形标识。新增图集由 [football-logos.cc](https://football-logos.cc/) 收录，标志归各权利人所有，见[使用说明](https://football-logos.cc/license/)。每条图片记录可追溯到[固定版本的原图](https://github.com/Leo4815162342/football-logos/tree/842d4924b3f69307cdf506ebed66dd10ab2fbce1/logos)或原文件页面。

## 号码

新增 93 个代表号码，更正 3 个。716 张卡有号码，713 张附来源。以球员、成年球队和效力时间交叉匹配。球员在同队穿过多个号码时保留有记录的代表号码，不能据此推断他每场的号码。

| 球员与球队 | 旧值 | 代表号码及依据 |
| --- | ---: | --- |
| 克鲁伊夫 · 费耶诺德 | 14 | [10 号，1983–84 赛季](https://www.transfermarkt.com/johan-cruyff/rueckennummern/spieler/8021) |
| 维阿 · 切尔西 | 9 | [31 号，1999–2000 赛季](https://www.transfermarkt.co.uk/george-weah/rueckennummern/spieler/8542) |
| 鲁弗 · 新西兰 | 9 | [7 号，多次入选记录](https://www.transfermarkt.com/wynton-rufer/rueckennummern/spieler/9538) |
| 克鲁伊夫 · 莱万特 | 待核 | [9 号，俱乐部历史回顾](https://www.levanteud.com/noticias/cruyff-jugo-en-el-levante) |
| 普拉蒂尼 · 科威特 | 待核 | [10 号，1988 年对苏联](https://arabicpost.net/sports/2023/04/05/مشاركة-بلاتيني-بقميص-منتخب-الكويت/) |

巴尔德拉马的卡利体育、巴兰基亚青年两张卡和格罗贝拉的津巴布韦卡仍标示意。另有 124 张卡没有可靠号码，保留待核。例如莫德里奇效力扎普雷希奇国际时，[当地报道](https://www.index.hr/amp/sport/clanak/modric-u-milanu-nece-nositi-desetku-talijani-otkrili-koji-je-broj-uzeo/2689729.aspx)和[球衣存档](https://www.oldfootballshirts.com/en/teams/i/inter-zapresic/old-inter-zapresic-football-shirt-s56210.html)的号码记录不同。可在[卡片表](../data/cards.json)筛查 number 为空的条目。

## 国内联赛

按联赛出场和进球统计，排除杯赛与洲际比赛。仅以下六张新加盟的卡补至 2025–26 赛季。巴吞联按前两个完整赛季合计，分别为 23 场 4 球和 26 场 4 球。

| 球员 | 球队和来源 | 赛季范围 | 出场 | 进球 |
| --- | --- | --- | ---: | ---: |
| 莫德里奇 | [AC 米兰](https://www.statmuse.com/fc/ask?q=Modric+stats+2025-26) | 2025–26 | 34 | 2 |
| 德布劳内 | [那不勒斯](https://calcio.napoli.it/calciatori/kevin-de-bruyne.html) | 2025–26 | 18 | 5 |
| 塔雷米 | [奥林匹亚科斯](https://www.besoccer.com/competition/rankings/super_league_greece/2026/groupall/top-scorers) | 2025–26 | 24 | 10 |
| 乔纳森·戴维 | [尤文图斯](https://www.statmuse.com/fc/ask?q=Jonathan+David+2025-26+stats) | 2025–26 | 35 | 6 |
| 奥乔亚 | [利马索尔 AEL](https://es.besoccer.com/jugador/g-ochoa-183235) | 2025–26 | 22 | 0 |
| 纳瓦斯 | [美洲狮](https://statz.ai/player/keylor-navas/186029) | 2025–26 | 38 | 0 |
| 颂克拉辛 | [巴吞联](https://www.national-football-teams.com/player/49876/Chanathip_Songkrasin.html) | 2023–24 至 2024–25 | 49 | 8 |

仍有六段经历缺少完整的联赛出场和进球记录。游戏保留待核，避免把未知场次计为零。

- [乔治·维阿](https://en.wikipedia.org/wiki/George_Weah) · Young Survivors，1981–1984 年
- [加林查](https://en.wikipedia.org/wiki/Garrincha) · Serrano，1951 年
- [车范根](https://en.wikipedia.org/wiki/Cha_Bum-kun) · 韩国信托银行，1976 年，以及韩国空军，1976–1979 年
- [阿里·代伊](https://en.wikipedia.org/wiki/Ali_Daei) · 阿尔达比勒独立，1987–1989 年
- [克里斯·伍德](https://www.waibopfootball.co.nz/newsarticle/167448?newsfeedId=744623) · 剑桥，2006 年
