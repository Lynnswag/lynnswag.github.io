// The notebook on the About desk. Newest entry is the open page; older
// ones are earlier pages. Paragraphs are separated by a blank line.

import type { Text } from '../lang'

export type Note = {
  date: string
  title: Text
  body: Text
}

// A square print at the head of the notebook page, whichever entry is open (480×480).
export const portrait = { src: '/about/pixel-bing.png', alt: '像素小人 · 林冰' }

export const notes: Note[] = [
  {
    date: '2026-11-15',
    title: { en: 'About me', zh: '关于我' },
    body: {
      en: `I am Lin Bing. I studied digital media technology, then moved into Internet of Things engineering — a combination that keeps me between the visual and the technical: I can shoot and cut a video, design the graphics, and also have the technical background to build and prototype things.

I've had two internships: an entertainment experience specialist at Tianwei, meeting customers in store, recommending pass packages and running the Douyin / Xiaohongshu accounts on the side; and a CAD drafter intern at an interior-design firm, independently completing 30+ construction drawing sets including elevations and detail callouts. During college I also led the Media Editorial Department (50k+ cumulative views on the WeChat account) and was a member of the Photography Association.

Tools: Photoshop, Illustrator, Premiere, After Effects, Blender; AutoCAD, ESP32 Arduino; C, Java, Python.

Easy to get along with, and serious about work. I don't make things awkward with people — whether greeting customers at the store or leading the media team at college, communication never was a problem. But on my own work I'm stubborn: if letter-spacing on a poster is 2px off, it gets tuned; if a CAD dimension line doesn't sit right, it gets redrawn. Things aren't done until they feel right.`,
      zh: `我是林冰，先学数字媒体技术，后读物联网工程。这个组合把我放在视觉与技术的中间——能拍能剪能做图，也有技术底子。

我有过两段实习：天维影游的文娱体验专员——线下接待客户、推介次卡套餐，抖音小红书账号也一起运营；装饰公司 CAD 实习绘图员——独立完成 30+ 套施工图纸，包括立面和节点大样。大学期间还当过传媒编辑部部长（公众号累计浏览量 5w+）和摄影协会成员。

常用工具：PS / AI / PR / AE / Blender，AutoCAD，ESP32 Arduino，C / Java / Python。

性格上好相处，做事较真。跟人打交道不拧巴，之前在门店实习接待客户、在编辑部带团队都没出过沟通问题；但对自己手上的活认死理——海报的字距差 2px 要调，CAD 图纸一条标注线没对齐也要重画，一件事没做到自己满意不算完。`,
    },
  },
  {
    date: '2026-11-01',
    title: { en: 'Awards and certificates', zh: '奖项与证书' },
    body: {
      en: `Awards: Outstanding Student Cadre (university level); finalist, Creative Star · Lanju Advertising Academy Award; second prize, university Digital Product Competition.

Certificates: National Computer Rank Examination Level 2; Computer Programmer (Level 3); CET-4; Photoshop specialist certificate.`,
      zh: `奖项荣誉：校级优秀学生干部；创意星球榄菊广告学院奖入围；校级数字化产品竞赛二等奖。

技能证书：全国计算机二级；计算机程序设计员（三级）；大学英语四级（CET-4）；Photoshop 专项证书。`,
    },
  },
]
