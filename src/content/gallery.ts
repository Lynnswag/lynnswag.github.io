// 作品图片清单：由 public/projects/ 下的文件名生成，数量变了改这里即可。

const pad = (n: number) => String(n).padStart(2, '0')

const series = (dir: string, prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/projects/${dir}/${prefix}-${pad(i + 1)}.jpg`)

// 海报：第一张已删除，剩余 6 张按内容分组重排
// poster-02 美牙先锋 / poster-03 引领趋势 / poster-04 牙倍美一站式 / poster-06 黄牙没了（牙粉广告 × 4）
// poster-05 奇境穿梭飞行影院（穿梭 × 1）
// poster-07 逃出大英博物馆 双羊尊（文创 × 1）
export const posters = [
  '/projects/visual-design/poster-02.jpg',
  '/projects/visual-design/poster-03.jpg',
  '/projects/visual-design/poster-04.jpg',
  '/projects/visual-design/poster-06.jpg',
  '/projects/visual-design/poster-05.jpg',
  '/projects/visual-design/poster-07.jpg',
]
export const illustrations = series('visual-design', 'illu', 7)
export const packaging = series('visual-design', 'pack', 3)
export const logos = series('visual-design', 'logo', 4)

// 3D 渲染：前 7 张用 3ds Max / Maya 做的场景，后 3 张用 Blender 做的广告海报与小动画
export const renders3d = [
  '/projects/3d/3d-01.jpg',
  '/projects/3d/3d-02.jpg',
  '/projects/3d/3d-03.jpg',
  '/projects/3d/3d-04.jpg',
  '/projects/3d/3d-05.jpg',
  '/projects/3d/3d-06.jpg',
  '/projects/3d/3d-07.jpg',
  '/projects/3d/blender-01.jpg',
  '/projects/3d/blender-02.png',
  '/projects/3d/blender-03.gif',
]
export const webPages = series('web', 'web', 3)

// 视频顺序：第5只 → 第2只 → 第1只 → 第3只 → 第4只 → 牙倍美短视频 1~7（clip-06~12）
export const clips = [
  '/projects/video/clip-05.mp4',
  '/projects/video/clip-02.mp4',
  '/projects/video/clip-01.mp4',
  '/projects/video/clip-03.mp4',
  '/projects/video/clip-04.mp4',
  '/projects/video/clip-06.mp4',
  '/projects/video/clip-07.mp4',
  '/projects/video/clip-08.mp4',
  '/projects/video/clip-09.mp4',
  '/projects/video/clip-10.mp4',
  '/projects/video/clip-11.mp4',
  '/projects/video/clip-12.mp4',
]
export const clipFrames = [
  '/projects/video/frame-05.jpg',
  '/projects/video/frame-02.jpg',
  '/projects/video/frame-01.jpg',
  '/projects/video/frame-03.jpg',
  '/projects/video/frame-04.jpg',
  '/projects/video/frame-06.jpg',
  '/projects/video/frame-07.jpg',
  '/projects/video/frame-08.jpg',
  '/projects/video/frame-09.jpg',
  '/projects/video/frame-10.jpg',
  '/projects/video/frame-11.jpg',
  '/projects/video/frame-12.jpg',
]
