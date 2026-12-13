// Pure catalog rules: no Vue, no import.meta.env, so `node --test` imports this directly.
import { CATEGORY_IDS, type CardLayout, type CategoryConfig, type CategoryId } from './config/categories.ts'
import type { ImageVariant, Project, ProjectImages } from './config/projects.ts'

export type TabId = CategoryId | 'all'
export type Group = { id: CategoryId; layout: CardLayout; projects: Project[] }
export type CatalogMessages = {
  projects: Record<string, { title: string; subtitle: string; description: string }>
  tags: Record<string, string>
}

export const categoryOf = (category?: string): CategoryId =>
  CATEGORY_IDS.find(id => id === category) ?? 'other'

// Enabled categories in the fixed Games → Profile → Other order, whatever order the config lists them in.
const enabledCategories = (categories: readonly CategoryConfig[]) =>
  CATEGORY_IDS.flatMap(id => categories.filter(category => category.id === id && category.enabled))

export function displayableProjects(projects: readonly Project[], categories: readonly CategoryConfig[]) {
  const enabled = new Set(enabledCategories(categories).map(category => category.id))
  return projects.filter(project => project.enabled && enabled.has(categoryOf(project.category)))
}

export function visibleTabs(projects: readonly Project[], categories: readonly CategoryConfig[], all = true): TabId[] {
  const used = new Set(displayableProjects(projects, categories).map(project => categoryOf(project.category)))
  const tabs = enabledCategories(categories).map(category => category.id).filter(id => used.has(id))
  return all && tabs.length > 1 ? ['all', ...tabs] : tabs
}

export const resolveTab = (selected: TabId, tabs: readonly TabId[]): TabId | undefined =>
  tabs.includes(selected) ? selected : tabs[0]

export const searchText = (project: Project, messages: CatalogMessages): string[] => {
  const text = messages.projects[project.id]
  return [text?.title, text?.subtitle, text?.description, ...project.tags.map(tag => messages.tags[tag] ?? tag)]
    .filter(value => value !== undefined)
}

export function groupProjects(
  projects: readonly Project[],
  categories: readonly CategoryConfig[],
  { selected = 'all', query = '', textOf = (project: Project): readonly string[] => [project.id, ...project.tags] }:
  { selected?: TabId; query?: string; textOf?: (project: Project) => readonly string[] } = {},
): Group[] {
  const term = query.trim().toLowerCase()
  const shown = displayableProjects(projects, categories)
    .filter(project => !term || textOf(project).some(value => value.toLowerCase().includes(term)))
  return enabledCategories(categories)
    .filter(category => selected === 'all' || category.id === selected)
    .map(category => ({ id: category.id, layout: category.layout, projects: shown.filter(project => categoryOf(project.category) === category.id) }))
    .filter(group => group.projects.length > 0)
}

// Breakpoints shared by the image sources below and mirrored (as documented values) in src/styles/tokens.css.
export const BREAKPOINTS = { mobileMax: 599, tabletMax: 1099, shortMax: 600 } as const
export type VariantName = keyof ProjectImages

const { mobileMax, tabletMax, shortMax } = BREAKPOINTS
// Source order matters: a landscape phone takes the wide artwork before the width rules apply.
const SOURCE_MEDIA: readonly { variant: VariantName; media: string; matches: (width: number, height: number) => boolean }[] = [
  {
    variant: 'desktop',
    media: `(orientation: landscape) and (min-width: ${mobileMax + 1}px) and (max-height: ${shortMax}px)`,
    matches: (width, height) => width > height && width > mobileMax && height <= shortMax,
  },
  { variant: 'mobile', media: `(max-width: ${mobileMax}px)`, matches: width => width <= mobileMax },
  { variant: 'tablet', media: `(max-width: ${tabletMax}px)`, matches: width => width <= tabletMax },
]

const SIZES: Record<CardLayout, string> = {
  immersive: `(max-width: ${mobileMax}px) 100vw, (max-width: ${tabletMax}px) 50vw, 600px`,
  compact: `(max-width: ${mobileMax}px) 100vw, (max-width: ${tabletMax}px) 50vw, 260px`,
}

export const variantFor = (width: number, height: number): VariantName =>
  SOURCE_MEDIA.find(source => source.matches(width, height))?.variant ?? 'desktop'

export function pictureSources(images: ProjectImages, layout: CardLayout) {
  return {
    sizes: SIZES[layout],
    fallback: images.desktop,
    sources: SOURCE_MEDIA.map(({ variant, media }) => {
      const image: ImageVariant = images[variant]
      return { variant, media, srcset: `${image.src} ${image.width}w`, width: image.width, height: image.height }
    }),
  }
}

type LinkConfig = { readonly links: { readonly github: { readonly url: string; readonly enabled: boolean } } }

// Every enabled external destination, once. Used by the link test and scripts/check-links.mjs.
export function externalLinks(site: LinkConfig, projects: readonly Project[]) {
  const links = [
    ...(site.links.github.enabled ? [{ source: 'site.github', url: site.links.github.url }] : []),
    ...projects.filter(project => project.enabled).flatMap(project => [
      { source: project.id, url: project.url },
      ...(project.secondary?.enabled ? [{ source: project.id + '.secondary', url: project.secondary.url }] : []),
    ]),
  ]
  return links.filter((link, index) => links.findIndex(other => other.url === link.url) === index)
}
