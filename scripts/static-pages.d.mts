export const featuredIds: string[];
export const homeRoutes: Array<{ path: string; lang: "en" | "ar"; title: string }>;
export function projectPath(id: string, lang?: "en" | "ar"): string;
export function renderHomeDocument(template: string, site: any, lang: "en" | "ar", data: any, assetPrefix?: string, markup?: string | null): string;
export function renderStoryDocument(site: any, project: any, lang: "en" | "ar", study: any, data: any, assetPrefix?: string): string;
export function renderStoryShell(site: any, routeData: { lang: "en" | "ar"; path: string }): string;
export function sitemapXml(site: any): string;
export function absolute(origin: string, path: string): string;
