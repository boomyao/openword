import type { LayoutPage, Range, ViewModel } from "../types";

export interface PageUpdateResult {
  page: LayoutPage;
  updatedPages: number[];
}

export function updatePage(page: LayoutPage, range?: Range): PageUpdateResult {
  return {
    page: {
      ...page,
      mainRange: range ?? page.mainRange,
    },
    updatedPages: [page.layoutIndex],
  };
}

export function updateView(view: ViewModel, pages: LayoutPage[] = []): ViewModel {
  return {
    ...view,
    layout_pages: pages.length ? pages : view.layout_pages,
    pageCount: pages.length ? pages.length : view.pageCount,
  };
}

export function updateZone(view: ViewModel, zonePageIndexes: number[] = []): number[] {
  return zonePageIndexes.filter((pageIndex) => pageIndex >= 0 && pageIndex < view.pageCount);
}

