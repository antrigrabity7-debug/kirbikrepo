declare module 'page-flip' {
  export interface PageFlipOptions {
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    useMouseEvents?: boolean;
    swipeDistance?: number;
    showCover?: boolean;
    mobileCornerUndefined?: boolean;
    maxShadowOpacity?: number;
    showDoublePage?: boolean;
  }

  export interface FlipEvent {
    data: number; // page index
  }

  export interface StateChangeEvent {
    data: 'user_fold' | 'fold_corner' | 'flipping' | 'read';
  }

  export class PageFlip {
    constructor(element: HTMLElement, options: PageFlipOptions);
    loadFromHTML(pages: HTMLElement[] | NodeListOf<HTMLElement>): void;
    updateFromHtml(pages: HTMLElement[] | NodeListOf<HTMLElement>): void;
    turnToPage(pageNum: number): void;
    turnToNextPage(): void;
    turnToPrevPage(): void;
    destroy(): void;
    on(event: 'flip', callback: (e: FlipEvent) => void): void;
    on(event: 'changeState', callback: (e: StateChangeEvent) => void): void;
    on(event: string, callback: (e: any) => void): void;
    off(event: string, callback: (e: any) => void): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getSettings(): PageFlipOptions;
    update(options: Partial<PageFlipOptions>): void;
  }
}
