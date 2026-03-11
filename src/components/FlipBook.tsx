import React, {
    forwardRef,
    useEffect,
    useMemo,
    useRef,
    useState,
    useImperativeHandle,
} from 'react';
import {GlobalWorkerOptions, getDocument, PDFDocumentProxy} from 'pdfjs-dist';
import type {PDFPageProxy} from 'pdfjs-dist/types/src/display/api';

import HTMLFlipBook from 'react-pageflip';
import './FlipBook.css';


GlobalWorkerOptions.workerSrc = '/js/pdf/pdf.worker.min.js';


export type FlipbookViewerProps = {
    pdfUrl: string;
    width?: number;
    height?: number;
    scale?: number;
    preloadBatch?: number;
    className?: string;
    onLinkClick?: (url: string, pageIndex: number) => void;
    activitiesUrl?: boolean
    startPageOverride?: number;
};

export type Chapter = {
    title: string;
    pageIndex: number;
    level: number;
};

export type FlipbookHandle = {
    flipNext: () => void;
    flipPrev: () => void;
    flipTo: (pageIndex: number) => void;
    getCurrentPage: () => number | null;
    getTotalPages: () => number;
    getInstance: () => any | null;
    getZoom: () => number;
    setZoom: (z: number) => void;
    zoomIn: (step?: number) => void;
    zoomOut: (step?: number) => void;
    resetZoom: () => void;
    getChapters: () => Promise<Chapter[]>;
};

const FlipbookViewer = forwardRef<FlipbookHandle, FlipbookViewerProps>(
    function FlipbookViewer(
        {
            pdfUrl,
            width = 900,
            height = 600,
            scale = 1.5,
            preloadBatch = 8,
            className,
            onLinkClick,
            activitiesUrl,
            startPageOverride
        },
        ref,
    ) {
        const [numPages, setNumPages] = useState<number>(0);
        type LinkRect = { x: number; y: number; w: number; h: number; url: string };
        type PageData = { src: string | null; vw: number; vh: number; links: LinkRect[] };

        const [pages, setPages] = useState<PageData[]>([]);
        const [loading, setLoading] = useState<boolean>(true);
        const [error, setError] = useState<string | null>(null);
        const docRef = useRef<PDFDocumentProxy | null>(null);

        const bookRef = useRef<any>(null);
        const wrapperRef = useRef<HTMLDivElement | null>(null);
        const firstPageRef = useRef<HTMLDivElement | null>(null);
        const [pageBox, setPageBox] = useState<{ w: number; h: number }>({ w: width, h: height });
        const [startAt, setStartAt] = useState<number>(0);
        const [zoom, setZoom] = useState<number>(1);
        const ZOOM_MIN = 0.5;
        const ZOOM_MAX = 3;
        const ZOOM_STEP_DEFAULT = 0.2;
        const [wrapperSize, setWrapperSize] = useState<{ w: number; h: number }>({ w: width, h: height });

        useImperativeHandle(
            ref,
            (): FlipbookHandle => ({
                flipNext: () => bookRef.current?.pageFlip()?.flipNext?.(),
                flipPrev: () => bookRef.current?.pageFlip()?.flipPrev?.(),
                flipTo: (pageIndex: number) => {
                    const inst = bookRef.current?.pageFlip?.();
                    if (!inst) return;
                    const total = (numPages && numPages > 0) ? numPages : pages.length;
                    const maxIdx = Math.max(0, total - 1);
                    const idx = Math.min(Math.max(0, Math.floor(pageIndex)), maxIdx);
                    if (typeof inst.getCurrentPageIndex === 'function') {
                        inst.flip?.(idx);
                    } else {
                        inst.flip?.(idx + 1);
                    }
                },
                getCurrentPage: () => {
                    const inst = bookRef.current?.pageFlip?.();
                    if (!inst) return null;
                    const cur = inst.getCurrentPageIndex?.();
                    if (typeof cur === 'number') return cur;
                    const page = inst.getCurrentPage?.();
                    return typeof page === 'number' ? page - 1 : null;
                },
                getTotalPages: () => (numPages && numPages > 0 ? numPages : pages.length),
                getInstance: () => bookRef.current?.pageFlip?.() ?? null,
                getZoom: () => zoom,
                setZoom: (z: number) => setZoom((prev) => {
                    const nz = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(z)));
                    return Number.isFinite(nz) ? nz : prev;
                }),
                zoomIn: (step?: number) => setZoom((z) => Math.min(ZOOM_MAX, +(z + (step ?? ZOOM_STEP_DEFAULT)).toFixed(3))),
                zoomOut: (step?: number) => setZoom((z) => Math.max(ZOOM_MIN, +(z - (step ?? ZOOM_STEP_DEFAULT)).toFixed(3))),
                resetZoom: () => setZoom(1),
                getChapters: async () => {
                    const doc = docRef.current;
                    if (!doc) return [];
                    try {
                        const outline: any[] | null = await (doc as any).getOutline?.();
                        if (!outline || !Array.isArray(outline) || outline.length === 0) return [];

                        const resolveDestToIndex = async (dest: any): Promise<number | null> => {
                            try {
                                let explicit = dest;
                                if (typeof explicit === 'string') {
                                    explicit = await (doc as any).getDestination?.(explicit);
                                }
                                if (Array.isArray(explicit) && explicit.length > 0) {
                                    const refOrNum = explicit[0];
                                    if (typeof refOrNum === 'number') {
                                        // 1-based número de página
                                        const idx = Math.max(0, Math.floor(refOrNum) - 1);
                                        if (idx < (doc.numPages ?? Infinity)) return idx;
                                    } else if (refOrNum) {
                                        const idx = await (doc as any).getPageIndex?.(refOrNum);
                                        if (typeof idx === 'number') return idx;
                                    }
                                }
                            } catch {
                                console.log('Erro ao resolver destino', dest);
                            }
                            return null;
                        };

                        const out: Chapter[] = [];
                        const walk = async (items: any[], level: number) => {
                            for (const it of items) {
                                const title: string = it?.title ?? '';
                                let pageIndex: number | null = null;
                                if (it?.dest) {
                                    pageIndex = await resolveDestToIndex(it.dest);
                                } else if (it?.url && typeof it.url === 'string') {
                                } else if (it?.action && typeof it?.unsafeUrl === 'string') {
                                    // noop
                                }
                                if (title && pageIndex !== null && pageIndex >= 0) {
                                    out.push({ title, pageIndex, level });
                                }
                                const kids = it?.items || it?.children;
                                if (kids && Array.isArray(kids) && kids.length) {
                                    await walk(kids, level + 1);
                                }
                            }
                        };

                        await walk(outline, 0);
                        out.sort((a, b) => a.pageIndex - b.pageIndex || a.level - b.level);
                        return out;
                    } catch {
                        return [];
                    }
                },
            }),
        );

        useEffect(() => {
            let cancelled = false;
            setLoading(true);
            setError(null);
            setPages([]);

            (async () => {
                try {
                    const doc = await getDocument({url: pdfUrl, withCredentials: false})
                        .promise;
                    if (cancelled) return;
                    docRef.current = doc;
                    setNumPages(doc.numPages);
                    setPages(
                        Array.from({ length: doc.numPages }, () => ({ src: null, vw: 0, vh: 0, links: [] }))
                    );
                } catch (e: any) {
                    if (!cancelled) setError(e?.message || 'Falha ao carregar PDF');
                } finally {
                    if (!cancelled) setLoading(false);
                }
            })();

            return () => {
                cancelled = true;
                if (docRef.current) {
                    docRef.current.cleanup();
                    docRef.current = null;
                }
                setStartAt(0);
            };
        }, [pdfUrl]);

        useEffect(() => {
            let cancelled = false;
            if (!docRef.current || numPages === 0) return;

            const renderPage = async (pageIndex: number) => {
                if (!docRef.current) return;
                const page: PDFPageProxy = await docRef.current.getPage(pageIndex + 1);
                const viewport = page.getViewport({scale});
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                if (!context) return;
                canvas.width = Math.floor(viewport.width);
                canvas.height = Math.floor(viewport.height);
                await page.render({canvasContext: context, viewport}).promise;
                const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
                canvas.width = 0;
                canvas.height = 0;
                const annotations = await page.getAnnotations({ intent: 'display' });
                const links: LinkRect[] = [];
                annotations.forEach((ann: any) => {
                    const url: string | undefined = ann.url || ann?.unsafeUrl;
                    if (!url || !ann?.rect) return;
                    const vrect = viewport.convertToViewportRectangle(ann.rect);
                    const left = Math.min(vrect[0], vrect[2]);
                    const top = Math.min(vrect[1], vrect[3]);
                    const right = Math.max(vrect[0], vrect[2]);
                    const bottom = Math.max(vrect[1], vrect[3]);
                    links.push({ x: left, y: top, w: right - left, h: bottom - top, url });
                });
                return { src: dataUrl, vw: Math.floor(viewport.width), vh: Math.floor(viewport.height), links } as PageData;
            };

            const loadBatch = async (start: number, end: number) => {
                const promises: Promise<PageData | undefined>[] = [];
                for (let i = start; i < end; i++) {
                    promises.push(renderPage(i));
                }
                const results = await Promise.all(promises);
                if (cancelled) return;
                setPages((prev) => {
                    const next = [...prev];
                    for (let i = start; i < end; i++) {
                        const idx = i - start;
                        if (results[idx]) next[i] = results[idx] as PageData;
                    }
                    return next;
                });
            };

            (async () => {
                for (let start = 0; start < numPages; start += preloadBatch) {
                    const end = Math.min(start + preloadBatch, numPages);
                    await loadBatch(start, end);
                    if (cancelled) break;
                }
            })();

            return () => {
                cancelled = true;
            };
        }, [numPages, scale, preloadBatch]);

        const ready = useMemo(() => pages.some((p) => p?.src), [pages]);

        useEffect(() => {
            if (!firstPageRef.current) return;
            const el = firstPageRef.current;
            const ro = new (window as any).ResizeObserver((entries: any) => {
                const cr = entries[0]?.contentRect;
                if (cr) setPageBox({ w: Math.max(1, cr.width), h: Math.max(1, cr.height) });
            });
            ro.observe(el);
            const rect = el.getBoundingClientRect();
            setPageBox({ w: Math.max(1, rect.width), h: Math.max(1, rect.height) });
            return () => {
                try { ro.disconnect(); } catch {}
            };
        }, [ready]);

        useEffect(() => {
            if (!wrapperRef.current) return;
            const el = wrapperRef.current;
            const ro = new (window as any).ResizeObserver((entries: any) => {
                const cr = entries[0]?.contentRect;
                if (cr) setWrapperSize({ w: Math.max(1, cr.width), h: Math.max(1, cr.height) });
            });
            ro.observe(el);
            const rect = el.getBoundingClientRect();
            setWrapperSize({ w: Math.max(1, rect.width), h: Math.max(1, rect.height) });
            return () => { try { ro.disconnect(); } catch {} };
        }, [ready]);

        useEffect(() => {
            if (typeof startPageOverride === 'number' && Number.isFinite(startPageOverride)) {
                setStartAt(Math.max(0, Math.floor(startPageOverride)));
                return;
            }
            const inst = bookRef.current?.pageFlip?.();
            if (!inst) return;
            const idx = typeof inst.getCurrentPageIndex === 'function'
                ? inst.getCurrentPageIndex()
                : (typeof inst.getCurrentPage === 'function' ? inst.getCurrentPage() - 1 : 0);
            if (typeof idx === 'number' && !Number.isNaN(idx)) {
                setStartAt(idx);
            }
        }, [activitiesUrl, startPageOverride]);

        if (error) {
            return (
                <div className={["fb-box", className].filter(Boolean).join(' ')} style={{ width, height }}>
                    <span className="fb-error">Erro ao abrir PDF: {error}</span>
                </div>
            );
        }

        if (loading || !ready) {
            return (
                <div className={["fb-box", className].filter(Boolean).join(' ')} style={{ width, height }}>
                    <span className="fb-muted">Carregando flipbook...</span>
                </div>
            );
        }

        return (
            <div
                ref={wrapperRef}
                className={["fb-wrapper", className].filter(Boolean).join(' ')}
                style={{
                    width: '100%',
                    height,
                    // Quando com zoom, habilita scroll horizontal e vertical no wrapper
                    // Mesmo com atividade aberta, precisamos permitir scroll quando em zoom
                    overflowX: (zoom > 1 ? 'auto' : 'hidden'),
                    overflowY: (zoom > 1 ? 'auto' : 'hidden'),
                    position: 'relative'
                }}
            >
                <div style={{ width: wrapperSize.w * zoom, height: height * zoom }} />
                <div
                    style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        width: wrapperSize.w,
                        height,
                        transform: `scale(${zoom})`,
                        transformOrigin: 'top left',
                    }}
                >
                    <HTMLFlipBook
                        ref={bookRef}
                        key={!!activitiesUrl ? 'single' : 'spread'}
                        width={!!activitiesUrl ? Math.max(200, Math.min(width, Math.floor(height * 0.72))) : width}
                        height={height}
                        drawShadow={!activitiesUrl}
                        usePortrait={!!activitiesUrl}
                        startPage={typeof startPageOverride === 'number' && Number.isFinite(startPageOverride) ? Math.max(0, Math.floor(startPageOverride)) : startAt}
                        flippingTime={500}
                        showPageCorners={true}
                        clickEventForward
                        maxShadowOpacity={activitiesUrl ? 0 : 0.2}
                        // Quando em zoom, não capturar eventos de mouse/toque do pageflip
                        mobileScrollSupport={zoom <= 1}
                        className="fb-book"
                        style={{ width: '100%', height: '100%' }}
                        size={'stretch'}
                        autoSize={true}
                        minWidth={0}
                        maxWidth={0}
                        minHeight={0}
                        maxHeight={0}
                        startZIndex={0}
                        showCover={true}
                        useMouseEvents={zoom <= 1}
                        swipeDistance={zoom <= 1 ? 30 : 9999}
                        disableFlipByClick={zoom > 1}
                    >
                        {pages.map((pageData, idx) => (
                            <div
                                key={idx}
                                className="flipbook-page"
                                ref={idx === 0 ? firstPageRef : undefined}
                                style={{ width: '100%', height: '100%', position: 'relative' }}
                            >
                                {pageData?.src ? (
                                    <>
                                        <img
                                            src={pageData.src}
                                            alt={`Página ${idx + 1}`}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'contain',
                                                background: '#fff',
                                                display: 'block',
                                            }}
                                            draggable={false}
                                        />
                                        {/* Hotspots de links sobrepostos */}
                                        <LinkHotspots
                                            containerWidth={pageBox.w || width}
                                            containerHeight={pageBox.h || height}
                                            imageWidth={pageData.vw}
                                            imageHeight={pageData.vh}
                                            links={pageData.links}
                                            onClick={(url) => {
                                                if (typeof onLinkClick === 'function') onLinkClick(url, idx);
                                            }}
                                        />
                                    </>
                                ) : (
                                    <div
                                        style={{
                                            display: 'grid',
                                            placeItems: 'center',
                                            width: '100%',
                                            height: '100%',
                                            background: '#fff',
                                        }}
                                    >
                                        Carregando...
                                    </div>
                                )}
                            </div>
                        ))}
                    </HTMLFlipBook>
                </div>
            </div>
        );
    },
);

export default FlipbookViewer;

function LinkHotspots({
    containerWidth,
    containerHeight,
    imageWidth,
    imageHeight,
    links,
    onClick,
}: {
    containerWidth: number;
    containerHeight: number;
    imageWidth: number;
    imageHeight: number;
    links: { x: number; y: number; w: number; h: number; url: string }[];
    onClick: (url: string) => void;
}) {
    const scale = Math.min(containerWidth / imageWidth, containerHeight / imageHeight);
    const dispW = imageWidth * scale;
    const dispH = imageHeight * scale;
    const offsetX = (containerWidth - dispW) / 2;
    const offsetY = (containerHeight - dispH) / 2;

    return (
        <div style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
            {links.map((l, i) => {
                const left = offsetX + l.x * scale;
                const top = offsetY + l.y * scale;
                const width = l.w * scale;
                const height = l.h * scale;
                return (
                    <button
                        key={i}
                        className="fb-hotspot"
                        style={{
                            position: 'absolute',
                            left,
                            top,
                            width,
                            height,
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            pointerEvents: 'auto',
                            outline: '2px solid transparent',
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            onClick(l.url);
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        onMouseUp={(e) => e.stopPropagation()}
                        onDoubleClick={(e) => e.stopPropagation()}
                    />
                );
            })}
        </div>
    );
}
