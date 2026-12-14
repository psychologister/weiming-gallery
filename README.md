# 未名湖 · 陪猫走到天黑

**[下载游戏与源码 ZIP](https://github.com/psychologister/weiming-gallery/archive/refs/heads/feat/lakeside-walk.zip)**　·　[玩法与十一景设计](walk/README.md)　·　[游戏源码](walk/)　·　[分层绘景](art/walk/)

解压后双击 **`walk/play.html`** 即可离线试玩。也可以只把这个文件发给同学。空格自动漫步，A / D 或方向键行走，E 和猫互动，M 翻看手记，P 保存照片。

在二教花架下遇见扭蛋机。穿过树荫看塔影，沿湖走过石舫和鲁斯亭，从燕南园的花墙边绕到小院看风车。黄昏时回到北岸，经过小红楼与校史馆前的荷池，在西南门和吹雪道晚安。全程十一景，自动漫步约 5 分 52 秒。查看[五只猫的来处与校园取景](walk/fieldnotes.md)。

![陪猫走到天黑 · 十一景预览](walk/preview.jpg)

---

# 未名湖 · 光影选片

**[打开互动图库](https://psychologister.github.io/weiming-gallery/)**　·　[40 张总览大图](https://psychologister.github.io/weiming-gallery/overview.png)　·　[绘图源码](art/)　·　[下载图库和源码 ZIP](https://github.com/psychologister/weiming-gallery/archive/refs/heads/main.zip)

五组光色，40 张横版游戏场景概念图。沿未名湖散步，看看哪一处树荫最适合停下来和猫打个招呼。

[![E08 湖边的最后一束光](images/E08.jpg)](https://psychologister.github.io/weiming-gallery/#E08)

## 一起选片

- 点总览浏览缩略图，或在手机上左右滑动画面。点对比固定一张，再选另一张，可拖动分界线或并排看。
- 复制浏览器地址就能分享当前画面，双图对比也能直接分享。
- 收藏保存在当前浏览器里。点导出可复制编号或保存清单，方便把选择发到群里。

推荐每人各挑一张构图、色彩和光影，附一句选择理由。三个编号可以不同。

## 五组画面

| 系列 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| 林隙微光 | [A01](https://psychologister.github.io/weiming-gallery/#A01) | [A02](https://psychologister.github.io/weiming-gallery/#A02) | [A03](https://psychologister.github.io/weiming-gallery/#A03) | [A04](https://psychologister.github.io/weiming-gallery/#A04) | [A05](https://psychologister.github.io/weiming-gallery/#A05) | [A06](https://psychologister.github.io/weiming-gallery/#A06) | [A07](https://psychologister.github.io/weiming-gallery/#A07) | [A08](https://psychologister.github.io/weiming-gallery/#A08) |
| 燕影深绿 | [B01](https://psychologister.github.io/weiming-gallery/#B01) | [B02](https://psychologister.github.io/weiming-gallery/#B02) | [B03](https://psychologister.github.io/weiming-gallery/#B03) | [B04](https://psychologister.github.io/weiming-gallery/#B04) | [B05](https://psychologister.github.io/weiming-gallery/#B05) | [B06](https://psychologister.github.io/weiming-gallery/#B06) | [B07](https://psychologister.github.io/weiming-gallery/#B07) | [B08](https://psychologister.github.io/weiming-gallery/#B08) |
| 钴蓝池畔 | [C01](https://psychologister.github.io/weiming-gallery/#C01) | [C02](https://psychologister.github.io/weiming-gallery/#C02) | [C03](https://psychologister.github.io/weiming-gallery/#C03) | [C04](https://psychologister.github.io/weiming-gallery/#C04) | [C05](https://psychologister.github.io/weiming-gallery/#C05) | [C06](https://psychologister.github.io/weiming-gallery/#C06) | [C07](https://psychologister.github.io/weiming-gallery/#C07) | [C08](https://psychologister.github.io/weiming-gallery/#C08) |
| 秋水晚霞 | [D01](https://psychologister.github.io/weiming-gallery/#D01) | [D02](https://psychologister.github.io/weiming-gallery/#D02) | [D03](https://psychologister.github.io/weiming-gallery/#D03) | [D04](https://psychologister.github.io/weiming-gallery/#D04) | [D05](https://psychologister.github.io/weiming-gallery/#D05) | [D06](https://psychologister.github.io/weiming-gallery/#D06) | [D07](https://psychologister.github.io/weiming-gallery/#D07) | [D08](https://psychologister.github.io/weiming-gallery/#D08) |
| 笔触与余光 | [E01](https://psychologister.github.io/weiming-gallery/#E01) | [E02](https://psychologister.github.io/weiming-gallery/#E02) | [E03](https://psychologister.github.io/weiming-gallery/#E03) | [E04](https://psychologister.github.io/weiming-gallery/#E04) | [E05](https://psychologister.github.io/weiming-gallery/#E05) | [E06](https://psychologister.github.io/weiming-gallery/#E06) | [E07](https://psychologister.github.io/weiming-gallery/#E07) | [E08](https://psychologister.github.io/weiming-gallery/#E08) |

## 修改和重绘

下载上方 ZIP 并解压。用浏览器打开 `index.html` 就能离线看图。也可以单独[下载离线版](https://raw.githubusercontent.com/psychologister/weiming-gallery/main/offline.html)。[A01 和 E02 对比](https://psychologister.github.io/weiming-gallery/#A01+E02)可以直接看同一构图的两种画法。

重绘需要 Node.js 和 npm。测试环境为 Windows、Node.js 24 和 npm 10。打开终端，进入解压后的仓库根目录，运行

```sh
cd art
npm ci
npm run scene -- E02 E08
```

用浏览器打开 `art/output/preview/打开图库.html`，点「图层」查看单层和视差。可以把编号换成任意一张或几张。比如在 [shots.cjs](art/shots.cjs) 的 E08 中把 `tx:1027` 改成 `tx:967`，再运行 `npm run scene -- E08`，塔和倒影就会向左移动 60 个画面单位。

| 想修改的内容 | 文件 |
|---|---|
| 40 张画面的构图、光色、位置和随机种子 | [shots.cjs](art/shots.cjs) |
| 人物、猫和白燕的矢量轮廓 | [actors.cjs](art/actors.cjs) |
| 博雅塔、石舫、亭和灰瓦建筑 | [places.cjs](art/places.cjs) |
| 植被、光照、水面、倒影及绘制顺序 | [paint.cjs](art/paint.cjs) |
| 总览图的排版和文字 | [sheet.cjs](art/sheet.cjs) |
| 分层查看器、在线选片界面和离线导出 | [gallery.cjs](art/gallery.cjs) · [index.html](index.html) · [review.cjs](art/review.cjs) |

### 重绘全部 40 张

在 `art` 目录运行

```sh
npm run build
npm run check
```

- `output/gallery/全部四十张.png` 为总览。中文标题使用微软雅黑，其他系统字体可能有差异。
- `output/gallery/场景/` 里是 1920 × 1080 原图。`output/gallery/分层/` 按编号保存透明 PNG 和 `shot.json`。按其中的 `layers` 顺序从后到前绘制，所有图层左上角对齐。`speed` 是相对行走平面的视差速度。
- `output/web/` 包含重绘后的在线版、离线版、总览图和缩略图。重绘只写到本地 `output/`，仓库首页保持原样。

画面采用 1280 × 720 的逻辑坐标，导出时放大 1.5 倍。角色移动时要同步更新水中的「人物猫影与碎光」层，否则水面会留着原位置的倒影。
