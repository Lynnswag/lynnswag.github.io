// The landing's title slide, and the contact links that close the About page.
// Change these first: they are the name on the slide and in the page title.

import type { Text } from '../lang'

export const site: {
  name: string
  // the line under the name on the title slide: what this portfolio is for
  caption: Text
  place: Text
  email: string
  links: { label: string; href: string }[]
} = {
  name: '林冰',
  caption: {
    en: 'Visual design · Brand & new media · 3D',
    zh: '视觉设计 · 品牌与新媒体 · 3D',
  },
  place: { en: 'Fuzhou, Fujian · 2027', zh: '福建福州 · 2027 届' },
  email: 'a8341051@163.com',
  links: [
    { label: '电话 17859570770', href: 'tel:17859570770' },
  ],
}
