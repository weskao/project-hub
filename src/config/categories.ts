// Tabs, in display order. `enabled: false` hides the tab, its section and its projects.
// `icon` is optional: a missing or failing file degrades to a text-only tab.
// `layout` picks the card variant: immersive (large artwork) or compact.
export const CATEGORY_IDS = ['games', 'profile', 'other'] as const
export type CategoryId = typeof CATEGORY_IDS[number]
export type CardLayout = 'immersive' | 'compact'
export type CategoryConfig = { readonly id: CategoryId; readonly enabled: boolean; readonly icon?: string; readonly layout: CardLayout }

export const categories: readonly CategoryConfig[] = [
  { id: 'games', enabled: true, icon: 'images/ui/tab-games.webp', layout: 'immersive' },
  { id: 'profile', enabled: true, icon: 'images/ui/tab-profile.webp', layout: 'compact' },
  { id: 'other', enabled: true, icon: 'images/ui/tab-other.webp', layout: 'compact' },
]

// The "All" tab. It also disappears on its own when fewer than two category tabs are visible.
export const allTab = { id: 'all', enabled: true, icon: 'images/ui/tab-all.webp' } as const
