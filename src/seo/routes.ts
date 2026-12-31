/** A public page that search engines may list. */
export interface IndexableRoute {
  /** Path without query string or hash, e.g. `/about`. */
  readonly path: string;
  /**
   * Last real change of the content as an ISO date (`2027-01-31`). Leave it out rather than using the build date: a
   * date that moves on every deploy teaches search engines to ignore it.
   */
  readonly lastModified?: string;
}

/**
 * Every public, indexable page, in the order of the sitemap. Add a route here when you create a page; remove it when
 * you delete one. Pages with URL parameters, drafts or utility screens never belong here.
 */
export const indexableRoutes: readonly IndexableRoute[] = [
  { path: "/" },
  { path: "/es" },
];
