# 火柴人导演课

[English](README.en.md)

导演、剪辑、自媒体，其实是一件事：**导演观众的注意力。**

这里有 44 个手法，火柴人每个都演两遍：不用它，和用了它。看一遍就懂，不用先背术语。

![左边不用，右边用了：封面、拉、反应镜头、顿帧](docs/img/pairs.gif)

### [打开课程 →](https://transcendo.github.io/stickman-film-school/)

不用安装，手机也能看。想离线用，下载仓库后双击 `docs/index.html`。

## 按观众看片的顺序学

| 观众走到哪 | 他在想什么 | 学什么 |
|---|---|---|
| **1 点进来** | 关我什么事？ | 选题、封面、标题 |
| **2 看下去** | 值得继续吗？ | 钩子和节奏 4 个，运镜 10 个，剪辑 10 个 |
| **3 入戏** | 我信吗？ | 构图 3 个，表演 7 个，冲击 4 个 |
| **4 留下来** | 还想看他的吗？ | 铺垫与回收、结尾、复盘 |

每一课都有：什么时候用、容易犯的错、一个马上能做的小练习，还有一句可以直接拿去跟 AI 或剪辑师说的话。能确定出处的，会告诉你去哪部片子里看它。

## 同一场戏，拍八遍

十秒钟，他打倒一个六倍高的巨人。故事从头到尾没变，每一遍只加一样东西。下面是同一拳的八个版本：

[![同一拳的八个版本](docs/img/eight-zh.png)](https://transcendo.github.io/stickman-film-school/takes.html)

[从第 1 遍看起 →](https://transcendo.github.io/stickman-film-school/takes.html)（有声音）

## 说不出哪里不对？

| 感觉 | 先试这几个 |
|---|---|
| 没人点 | 选题、封面、标题 |
| 打得没劲 | 预备、顿帧、震屏 |
| 太乱、显廉价 | 视觉焦点、剪影、封面 |
| 中间想划走 | 钩子、升级、复盘 |
| 结尾没感觉 | 铺垫与回收、结尾、反白 |

网页里有完整的十二种，点一下就跳到演示。

## 一起做

画面和声音全是代码算出来的，没有外部素材，也不用装任何依赖。

- **改文字**：只改 [`docs/lessons.js`](docs/lessons.js)，中英文写在一起。
- **改演示**：[`docs/demos.js`](docs/demos.js) 和 [`docs/demos-audience.js`](docs/demos-audience.js)。每个演示是一个函数，`on` 为假演“不用”，为真演“用了”。
- **改《拍八遍》**：[`docs/takes.js`](docs/takes.js) 管画面，[`docs/takes-sound.js`](docs/takes-sound.js) 管声音。
- **改完检查**：`node tools/render.mjs check`（需要 Node 22 以上和 Chrome）。

发现讲错的地方，或者知道更好的经典片例子，欢迎提 issue。影片例子请写清片名、年份和是哪一段，不要上传画面。

## 许可

代码 [MIT](LICENSE)，课程内容 [CC BY-SA 4.0](LICENSE-CONTENT.md)。课程由人和 AI 一起制作。
