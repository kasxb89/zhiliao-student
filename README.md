# 知了 · 八科互动学习实验室

把一道题展开成可以操作的场景。读《望庐山瀑布》时可以换个角度观察山水，学习杠杆时可以调整支点，研究空间对角线时还能切换到平面几何对照图。

每门学科提供一道精选样题、四步讲解、三组预设追问和一道巩固题。课程覆盖语文、数学、英语、物理、化学、生物、地理和政治。

## 在浏览器里体验

建议使用 Node.js 22.12+ 和 npm。从仓库根目录执行以下命令。

```sh
cd student-preview
npm ci
npm run dev -- --port 5188
```

访问 [手机预览框](http://127.0.0.1:5188/) 或 [全屏应用视图](http://127.0.0.1:5188/?view=app)。选择任一学科，拖动视角、调整参数，再完成一道练习。支持收藏、查看学习足迹和下载课程 JSON。界面使用当前浏览器保存记录，语音朗读依赖浏览器支持。

在 `student-preview` 中运行 `npm run build` 进行类型检查并输出静态页面到仓库根目录的 `dist-student/`。

## 修改一节课

| 位置 | 作用 |
| --- | --- |
| [lessons.ts](components/student-learning/data/lessons.ts) | 样题、步骤、参数、追问和答案 |
| [components](components/student-learning/components) | Three.js 场景、SVG 回退与 JSXGraph 几何视图 |
| [openmaicBridge.ts](components/student-learning/openmaicBridge.ts) | 从课程数据构建并校验 OpenMAIC 格式的课堂内容 |
| [student-preview](student-preview) | Vite 入口、桌面手机预览框和 Capacitor 配置 |

页面使用内置样题与预设讲解，无需模型密钥或数据库。图片入口提供本地预览，未接入拍题 OCR 或实时生成服务。

## 生成移动端工程

已提供 Capacitor 配置。首次生成前在 `student-preview/capacitor.config.ts` 中改用自己的应用标识。进入 `student-preview`，完成依赖安装和网页构建后，按目标平台选择一组命令。

```sh
# Android，需要 Android Studio
npx cap add android
npm run native:android

# iOS，需要 macOS 和 Xcode
npx cap add ios
npm run native:ios
```

以后网页更新可用 `npm run native:sync` 重新构建和同步。平台模板由本机构建工具创建，仓库不包含签名、安装包或预先生成的原生工程。

## 项目来源

本项目基于 [THU-MAIC/OpenMAIC](https://github.com/THU-MAIC/OpenMAIC/tree/a8c745a79141121cf40ae8541a1a38ccbb09e14b) 二次开发，保留了 [DSL 源码](packages/@openmaic/dsl/src)，独立实现学生界面、样题与交互场景。参见 [MIT 许可](LICENSE)、[第三方声明](STUDENT-NOTICES.md)及[依赖许可](student-preview/licenses)。
