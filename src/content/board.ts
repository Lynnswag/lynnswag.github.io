// Photos pinned on the About corkboard: nine prints (eight life photos + one
// resume card), all the same size on the board.
// Put image files in public/board/: `src` is the square print on the board (512×512),
// `full` the whole photo the About page opens on click (long side ~1600px).
// A short caption is written under the photo. A slot with `resume: true` shows
// a drawn business card; clicking it opens the inline resume instead of an image.

export type Photo = { src?: string; full?: string; caption?: string; resume?: boolean }

// 7 张生活照 + 1 张风景 + 1 张简历名片（统一 512×512 打印）
export const photos: Photo[] = [
  { src: '/board/photo-1.jpg', full: '/board/full/photo-1.jpg', caption: '生活照', resume: false },
  { src: '/board/photo-2.jpg', full: '/board/full/photo-2.jpg', caption: '生活照', resume: false },
  { caption: '简历 · Click', resume: true }, // ← 名片（runtime canvas 绘制）
  { src: '/board/photo-4.jpg', full: '/board/full/photo-4.jpg', caption: '生活照', resume: false },
  { src: '/board/photo-5.jpg', full: '/board/full/photo-5.jpg', caption: '生活照', resume: false },
  { src: '/board/photo-3.jpg', full: '/board/full/photo-3.jpg', caption: '生活照', resume: false },
  { src: '/board/photo-8.jpg', full: '/board/full/photo-8.jpg', caption: '生活照', resume: false },
  { src: '/board/photo-9.jpg', full: '/board/full/photo-9.jpg', caption: '树影画', resume: false },
  { src: '/board/photo-10.jpg', full: '/board/full/photo-10.jpg', caption: '生活照', resume: false },
]
