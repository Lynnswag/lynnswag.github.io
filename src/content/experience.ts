// Typed onto the typewriter's sheet, newest first. Two or three bullets per
// job, each with the one fact worth keeping.

import type { Text } from '../lang'

export type Job = {
  company: Text
  url: string
  role: Text
  place: Text
  start: string
  end: string
  bullets: Text[]
}

export const experience: Job[] = [
  {
    company: { en: 'Tianwei Yingyou Technology Co., Ltd.', zh: '天维影游科技有限公司' },
    url: '',
    role: { en: 'Entertainment Experience Specialist', zh: '文娱体验专员' },
    place: { en: 'Fuzhou', zh: '福州' },
    start: '2025.05',
    end: '2025.08',
    bullets: [
      { en: 'Met customers in store, found out what they wanted and recommended pass packages — about ¥30,000 in sales.', zh: '线下接待客户，挖掘消费需求并推介次卡套餐，累计促成销售额约 30000 元。' },
      { en: 'Ran the Douyin and Xiaohongshu accounts end to end — topics, shooting, editing, graphics — pulling online traffic into the store.', zh: '运营抖音、小红书账号，从选题、拍摄剪辑到图文全包，把线上流量带回门店。' },
      { en: 'Handled DMs and comments, turning online enquiries into store visits.', zh: '维护私信与评论，承接线上咨询并转化为到店体验。' },
    ],
  },
  {
    company: { en: 'Fuzhou Liudushikong Decoration Design Engineering Co., Ltd.', zh: '福州六度空间装饰设计工程有限公司' },
    url: '',
    role: { en: 'CAD Drafter', zh: 'CAD 绘图员' },
    place: { en: 'Fuzhou', zh: '福州' },
    start: '2024.11',
    end: '2025.05',
    bullets: [
      { en: 'Drew and revised construction drawings — plans, elevations and detail callouts — used directly on site and in delivery.', zh: '协助绘制与修改施工图，涵盖建筑、立面及节点大样，图纸直接用于施工与交付。' },
      { en: 'Optimised 30+ drawing sets on my own, all meeting the drafting standard.', zh: '独立完成 30+ 套图纸优化，出图符合制图规范。' },
      { en: 'Flagged drafting issues with the team to keep projects on schedule.', zh: '对接团队同步制图问题，保障项目按期推进。' },
    ],
  },
  {
    company: { en: 'News & Publicity Centre, Media Editorial Department', zh: '新闻宣传中心 · 传媒编辑部' },
    url: '',
    role: { en: 'Head of Department', zh: '部长' },
    place: { en: 'Fuzhou', zh: '福州' },
    start: '2023.09',
    end: '2024.06',
    bullets: [
      { en: 'Led the college WeChat account: topics, layout and publishing; 50,000+ cumulative views.', zh: '统筹学院公众号选题策划、图文排版与内容发布，产出内容累计浏览量 5w+。' },
      { en: 'Reviewed drafts, assigned the team and kept the publishing calendar; 100% of targets met.', zh: '负责稿件审核、团队分工安排，把控内容排期，任务目标完成率 100%。' },
    ],
  },
  {
    company: { en: 'College Photography Association', zh: '院摄影协会' },
    url: '',
    role: { en: 'Member', zh: '成员' },
    place: { en: 'Fuzhou', zh: '福州' },
    start: '2023.10',
    end: '2025.06',
    bullets: [
      { en: 'Attended weekly shooting sessions and post-processing workshops, learning lighting, composition and Lightroom.', zh: '参与每周外拍与后期 workshop，学习布光、构图与 Lightroom 调色。' },
      { en: 'Shot and edited 20+ photo albums for club events, campus parties and graduation ceremonies.', zh: '为社团活动、校园晚会、毕业典礼拍摄并剪辑 20+ 组照片合集。' },
      { en: 'Three of my prints were selected for the association\'s annual exhibition.', zh: '三张作品入选协会年度摄影展。' },
    ],
  },
]

// Typed under the jobs on the same sheet.
export type School = { school: Text; degree: Text; start: string; end: string }

export const education: School[] = [
  {
    school: { en: 'Fujian Jiangxia University', zh: '福建江夏学院' },
    degree: { en: 'B.Eng. Internet of Things Engineering · top 10% of major', zh: '物联网工程 · 本科 · 专业排名前 10%' },
    start: '2025.09',
    end: '2027.06',
  },
  {
    school: { en: 'Zhangzhou Vocational and Technical College', zh: '漳州职业技术学院' },
    degree: { en: 'Diploma, Digital Media Technology · top 5% of major', zh: '数字媒体技术 · 大专 · 专业排名前 5%' },
    start: '2022.09',
    end: '2025.06',
  },
]
