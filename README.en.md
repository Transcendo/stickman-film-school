# Stickman Film School

[中文](README.md)

Directing, editing and getting watched are one job: **directing the viewer's attention.**

Here are 44 techniques. A stickman acts out each one twice: without it, and with it. You see the difference first and learn the name second.

![Left without, right with: thumbnail, pull out, reaction shot, hit stop](docs/img/pairs.gif)

### [Open the course →](https://transcendo.github.io/stickman-film-school/?lang=en)

Nothing to install, and it works on a phone. To use it offline, download the repository and double-click `docs/index.html`.

## In the order a viewer meets your video

| Where the viewer is | What they are thinking | What you learn |
|---|---|---|
| **1 Click** | Why should I care? | Topic, thumbnail, title |
| **2 Stay** | Is this worth my time? | 4 on hooks and rhythm, 10 camera moves, 10 cuts |
| **3 Feel** | Do I believe it? | 3 on framing, 7 on acting, 4 on impact |
| **4 Remember** | Do I want more of this? | Setup and payoff, endings, reading the retention curve |

Every lesson tells you when to use it, what usually goes wrong, one small exercise you can do right away, and one sentence you can hand straight to an AI or an editor. Where we are sure of a reference, it also names a film where you can see it.

## One scene, eight takes

In ten seconds he takes down a giant six times his height. The story never changes. Each take adds one thing. Here is the same punch, eight times:

[![The same punch in eight takes](docs/img/eight-en.png)](https://transcendo.github.io/stickman-film-school/takes.html?lang=en)

[Start from take 1 →](https://transcendo.github.io/stickman-film-school/takes.html?lang=en) (with sound)

## Something feels off?

| The feeling | Try these first |
|---|---|
| Nobody clicks | Topic, thumbnail, title |
| Hits feel weak | Anticipation, hit stop, screen shake |
| Cluttered, looks cheap | Focal point, silhouette, thumbnail |
| I drift off in the middle | Hook, escalation, read the curve |
| The ending falls flat | Setup and payoff, ending, inversion |

The site has all twelve, each linked to its demo.

## Contribute

Every picture and sound is computed by code. There are no outside assets and no dependencies.

- **Words**: edit [`docs/lessons.js`](docs/lessons.js) only. Both languages sit side by side.
- **Demos**: [`docs/demos.js`](docs/demos.js) and [`docs/demos-audience.js`](docs/demos-audience.js). Each demo is one function; `on` is false for "without" and true for "with".
- **Eight Takes**: [`docs/takes.js`](docs/takes.js) for the picture, [`docs/takes-sound.js`](docs/takes-sound.js) for the sound.
- **Check your change**: `node tools/render.mjs check` (needs Node 22 or later, and Chrome).

If something is wrong, or you know a better film example, please open an issue. Give the title, the year and the scene, and do not upload footage.

## License

Code is [MIT](LICENSE). Lessons are [CC BY-SA 4.0](LICENSE-CONTENT.md). Made by people and AI together.
