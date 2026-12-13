export const categories = [
  { id: 'games', label: '遊戲', english: 'Games' },
  { id: 'profile', label: '個人檔案', english: 'Profile' },
  { id: 'other', label: '其他', english: 'Other projects' },
] as const

export type Category = typeof categories[number]['id']
export type Project = {
  id: string
  category?: string
  title: string
  subtitle: string
  description: string
  image: string
  imageAlt: string
  url: string
  secondary: { label: string; url: string }
  tags: readonly string[]
}

export const projects: readonly Project[] = [
  {
    id: 'skyline-rush', category: 'games', title: 'Skyline Rush',
    subtitle: '3D 街機競速',
    description: '在城市天際線、山路與海岸公路間競速，體驗漂移、氮氣加速與空中飛行。',
    image: 'skyline.webp', imageAlt: 'Skyline Rush 原始封面：跑車與夜色天際線',
    url: 'https://weskao.github.io/skyline-rush/',
    secondary: { label: 'GitHub', url: 'https://github.com/weskao/skyline-rush' },
    tags: ['Vue', 'Three.js', '瀏覽器遊戲'],
  },
  {
    id: 'eclipse-survivors', category: 'games', title: 'Eclipse Survivors',
    subtitle: '暗黑奇幻生存動作',
    description: '挑選英雄，迎戰魔物浪潮，組合技能與進化能力，挑戰史詩級首領。',
    image: 'eclipse.webp', imageAlt: 'Eclipse Survivors 原始封面：實際遊戲場景與英雄',
    url: 'https://weskao.github.io/eclipse-survivors/',
    secondary: { label: 'GitHub', url: 'https://github.com/weskao/eclipse-survivors' },
    tags: ['Vue', 'Canvas', '瀏覽器遊戲'],
  },
  {
    id: 'personal-profile', category: 'profile', title: 'Wes Kao',
    subtitle: 'Flutter 工程師 × AI Agent Harness 建構者',
    description: '探索我的工程經歷、技術專長、開源作品與個人介紹。',
    image: 'profile.webp', imageAlt: 'Wes Kao 個人網站原始封面',
    url: 'https://weskao-profile.vercel.app/',
    secondary: { label: 'v0.7.1 Release', url: 'https://github.com/weskao/personl_profile/releases/tag/v0.7.1' },
    tags: ['個人網站', 'Portfolio'],
  },
  {
    id: 'election-watch', category: 'other', title: '選舉觀測站',
    subtitle: 'Election Watch',
    description: '透過互動式台灣地圖與圖表，探索地方選舉結果與政黨席次。',
    image: 'election.webp', imageAlt: '選舉觀測站原始桌面版畫面',
    url: 'https://weskao.github.io/taiwan-election-2026-dashboard/',
    secondary: { label: 'GitHub', url: 'https://github.com/weskao/taiwan-election-2026-dashboard' },
    tags: ['資料視覺化', 'Vue', 'PWA'],
  },
]

export function categoryOf(category?: string): Category {
  return category === 'games' || category === 'profile' ? category : 'other'
}

export function groupProjects(items: readonly Project[], query = '', selected: Category | 'all' = 'all') {
  const term = query.trim().toLowerCase()
  return categories
    .filter(category => selected === 'all' || category.id === selected)
    .map(category => ({
      ...category,
      projects: items.filter(p => categoryOf(p.category) === category.id &&
        [p.title, p.subtitle, p.description, ...p.tags, p.id].some(value => value.toLowerCase().includes(term))),
    }))
    .filter(group => group.projects.length > 0)
}
