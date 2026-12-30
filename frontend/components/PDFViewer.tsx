'use client';

import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PDFViewerProps {
  documentId: number;
  token: string;
  view: {page: number; answer: string};
  onPage: (page: number) => void;
  onTopic: (topic: string) => void;
}

export default function PDFViewer({ documentId, token, view, onPage, onTopic }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(1);
  const pageNumber = Math.min(numPages, view.page);
  useEffect(() => {
    containerRef.current?.scrollTo({ top: 0 });
  }, [view]);
  const [containerWidth, setContainerWidth] = useState<number>(600);
  const containerRef = useRef<HTMLDivElement>(null);

  // Dynamically calculate width based on parent container size
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          // Subtract padding to leave space around canvas
          const padding = window.innerWidth < 640 ? 24 : 32;
          setContainerWidth(Math.floor(entry.contentRect.width) - padding);
        }
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const file = useMemo(
    () => ({
      url: `http://localhost:8000/api/documents/${documentId}/file`,
    }),
    [documentId]
  );

  const options = useMemo(
    () => ({
      httpHeaders: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  const highlightSource = useCallback(() => {
    if (!view.answer) return;
    const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const answer = ' ' + normalize(view.answer) + ' ';
    const spans = containerRef.current?.querySelectorAll<HTMLElement>('.textLayer span[role="presentation"]');
    let first: HTMLElement | undefined;
    spans?.forEach(span => {
      const words = normalize(span.textContent ?? '').split(' ');
      const matches = words.some((_, i) => i >= 3 &&
        answer.includes(' ' + words.slice(i - 3, i + 1).join(' ') + ' '));
      span.classList.toggle('source-match', matches);
      if (matches) first ??= span;
    });
    first?.scrollIntoView({ block: 'center' });
  }, [view]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0b0b0b] overflow-hidden">
      {/* Document Controls Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#121212] border-b border-[#242424] text-xs text-gray-300 shrink-0">
        <span className="truncate font-medium">{view.answer ? 'Cited page' : 'PDF Document'}</span>

        {/* Pagination Actions */}
        <div className="flex items-center gap-2">
          <button
            disabled={pageNumber <= 1}
            onClick={() => onPage(pageNumber - 1)}
            className="p-1 rounded hover:bg-[#222] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            aria-label="Previous Page"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-[11px] font-mono text-gray-400">
            {pageNumber} / {numPages}
          </span>

          <button
            disabled={pageNumber >= numPages}
            onClick={() => onPage(pageNumber + 1)}
            className="p-1 rounded hover:bg-[#222] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            aria-label="Next Page"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Canvas viewport container */}
      <div
        ref={containerRef}
        className="flex-1 w-full overflow-auto p-3 sm:p-4 flex justify-center items-start scrollbar-thin scrollbar-thumb-zinc-800"
      >
        <Document
          file={file}
          options={options}
          onLoadSuccess={pdf => {
            onDocumentLoadSuccess(pdf);
            pdf.getPage(1).then(page => page.getTextContent()).then(({ items }) => {
              const title = items.flatMap(item => 'str' in item ? [item.str.trim()] : [])
                .find(line => line.length >= 6 && line.length <= 65 && !/@|https?:|www\.|[?!.]$/.test(line));
              if (title) onTopic(title);
            }).catch(() => onTopic(''));
          }}
          loading={
            <div className="flex h-64 w-full items-center justify-center gap-2 text-gray-400 text-xs">
              <Loader2 className="h-5 w-5 animate-spin text-[#adf73f]" />
              <span>Loading document...</span>
            </div>
          }
          error={
            <div className="flex h-64 w-full items-center justify-center text-red-400 text-xs text-center p-4">
              Unable to load PDF file. Please verify your authentication or try re-uploading.
            </div>
          }
        >
          <Page
            key={pageNumber}
            pageNumber={pageNumber}
            width={containerWidth > 0 ? containerWidth : 300}
            renderAnnotationLayer
            onRenderTextLayerSuccess={highlightSource}
            renderTextLayer
            className="shadow-2xl rounded-sm overflow-hidden"
          />
        </Document>
      </div>
    </div>
  );
}
