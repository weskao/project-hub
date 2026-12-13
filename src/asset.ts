// Config stores asset paths relative to the site root; this resolves them against the deploy base.
export const asset = (path: string) => import.meta.env.BASE_URL + path
