# 交互式元素周期表壁纸

[English](README.md) · **[下载 Mac 壁纸 ZIP](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/releases/latest/download/Periodic-Table-Mac-Smooth.zip)** · [浏览器单文件版](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/releases/latest/download/Periodic-Table-Smooth.html) · [60 帧演示视频](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/releases/latest/download/Periodic-Table-Smooth-60fps.mp4)

## 为什么把这张壁纸移植到 Mac

我在 Windows 上用 [A G 的元素周期表壁纸](https://steamcommunity.com/sharedfiles/filedetails/?id=1828698678) 时，最方便的是不用打开浏览器，直接在桌面上就能查元素。我也想在 Mac 上这样用，但 [Steam 上的 Wallpaper Engine 桌面版只支持 Windows](https://help.wallpaperengine.io/en/functionality/linuxmacos.html)。

所以我把这张壁纸移植到了 macOS。现在用 [Open Wallpaper Engine](https://openwallpaperengine.app/)，就能在 Mac 桌面上保留原来的交互。鼠标移到元素上，格子会放大。点一下就能看到电子层分布，再点元素名称就能查看各项属性。

![鼠标从铁移到钴，钴在原位展开，显示电子层动画后收回](preview.gif)

壁纸使用英文界面。118 个元素、电子层动画和属性数据均可离线使用。只有主动打开维基百科摘要时才会联网。

## 在 Mac 上安装

1. 安装免费的 [Open Wallpaper Engine](https://openwallpaperengine.app/)，需要 macOS 14 或更新版本和支持 Metal 的 Mac。导入本地网页壁纸无需登录 Steam。
2. 打开 **设置 → 插件**，安装 **Chromium 网页引擎**。
3. 把 `Periodic-Table-Mac-Smooth.zip` 直接拖进「已安装」的壁纸列表。如果 Safari 已经自动解压，请点 **+ → 打开墙纸**，选择同时含有 `project.json` 和 `index.html` 的整个文件夹。
4. 选中 **Periodic Table of Elements · Smooth**，在 **详细信息 → 网页引擎** 里明确选择 **Chromium**，再点 **设为墙纸**。

**用 Ca 测一下。** 把鼠标移到 Ca 上，先不要点击，格子应该会放大。单击后，右上角会显示 **2、8、8、2** 四层电子数。再点英文名 **Calcium** 可以打开属性面板。

> **能点击但不能悬停时，优先检查第 4 步。** 安装插件后，单张壁纸的引擎仍可能是「自动」。在 Mac 上测试时，手动切换到 Chromium 后桌面悬停恢复了。

## 如何操作

| 操作 | 效果 |
| --- | --- |
| 悬停在元素上 | 格子放大到 1.35 倍，周围格子的位置保持不变。 |
| 单击元素 | 原地放大到 3 倍，周围变暗，显示电子层动画。 |
| 单击放大后的符号或周围空白处 | 收回格子。 |
| 单击放大后的英文名称 | 查看六项属性。点 **Wikipedia summary** 可读取英文维基百科摘要。 |
| 悬停在顶部分类名上 | 高亮这一类元素。单击锁定，再点一次或点空白处取消。 |
| 打开 **Atomic mass** 菜单 | 在原子量、发现年份、地壳丰度、电负性、电子排布和第一电离能之间切换。 |
| 在浏览器或预览窗口按 **← / →**、**I**、**Esc** | 分别用于切换已展开的元素、打开属性面板、返回上一步。 |

「详细信息」里还可以更改背景色和表格大小。选择 **Last used** 后，如果宿主允许本地存储，页面会记住上次选中的属性。

## 常见问题

**导入后找不到壁纸**

先清空「已安装」中的筛选条件。确认导入的是壁纸 ZIP 或含有 `project.json` 的文件夹。单独下载的 HTML 文件可以直接用浏览器打开。

**窗口里能悬停，设为桌面后没有反应**

右键这张壁纸，选择「在窗口中播放 → 最大化预览」做对照。确认桌面使用 Chromium，再移到没有其他窗口遮挡的区域。在详细信息里打开 **Show pointer test**，移动鼠标时观察 **Moves** 是否增加。测完关掉即可。

**文字发虚或动画不流畅**

- 在「设置 → 性能 → 质量」将「纹理分辨率」设为「高质量」。在「设置 → 优化」关闭「以标准分辨率渲染网页墙纸」。
- 先试 60 FPS。120 Hz 屏幕可以试 120 FPS，帧率越高通常越耗电。拔掉电源后变慢时，检查「电池帧速率上限」。
- **Show page FPS** 显示网页动画回调频率和宿主报告的帧率设置，屏幕实际显示的帧率可能不同。若动画静止，请检查系统「减弱动态效果」和壁纸暂停规则。

## 其他打开方式

下载单文件版后，直接用 Safari 或 Chrome 打开即可。使用 [Plash](https://sindresorhus.com/plash) 时，先解压壁纸 ZIP，依次选择 **Add Website… → Local Website…**，选中含 `index.html` 的文件夹。需要交互时打开 **Browsing Mode**。

## 源码和许可

下载源码后直接打开 `index.html` 即可运行。用 Python 3.9 或更新版本运行 `python3 build.py`，会在 `dist/` 生成壁纸 ZIP 和独立 HTML。开发和测试见 [贡献指南](CONTRIBUTING.md)。

项目保留 [Mike Golus 的原作](https://codepen.io/mikegolus/pen/OwrPgB) 和 [A G 的 Steam 创意工坊壁纸](https://steamcommunity.com/sharedfiles/filedetails/?id=1828698678) 署名。代码采用 [MIT 许可](LICENSE)。数据来源与局限见 [数据说明](DATA.md)。在线摘要由维基百科贡献者撰写，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可。

Open Wallpaper Engine 项目文档包括[导入壁纸](https://github.com/deepratna-awale/open-wallpaper-engine-mac/wiki/Importing-Wallpapers)、[网页壁纸](https://github.com/deepratna-awale/open-wallpaper-engine-mac/wiki/Web-Wallpapers)和[性能设置](https://github.com/deepratna-awale/open-wallpaper-engine-mac/wiki/Settings-Performance)。
