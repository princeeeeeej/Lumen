'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  isGenerating?: boolean;
}

export default function MarkdownRenderer({
  content,
  isGenerating = false,
}: MarkdownRendererProps) {
  return (
    <div className="text-xs sm:text-sm break-words overflow-hidden font-sans font-normal">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => (
            <p className="mb-2.5 last:mb-0 leading-relaxed text-gray-200 font-normal">
              {children}
            </p>
          ),
          h1: ({ children }) => (
            <h1 className="text-base font-normal text-white mt-3 mb-2 border-b border-[#2d2d2d] pb-1">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-normal text-white mt-2.5 mb-1.5">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs sm:text-sm font-normal text-[#adf73f] mt-2 mb-1">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 my-2 space-y-1 text-gray-200 font-normal">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 my-2 space-y-1 text-gray-200 font-normal">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed font-normal">{children}</li>
          ),
          strong: ({ children }) => (
            <span className="font-normal text-gray-100">{children}</span>
          ),
          b: ({ children }) => (
            <span className="font-normal text-gray-100">{children}</span>
          ),
          em: ({ children }) => (
            <em className="italic text-gray-300 font-normal">{children}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#adf73f] pl-3 py-1 my-2 text-gray-400 italic bg-[#151515] rounded-r font-normal">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-2 border border-[#2d2d2d] rounded-lg font-sans">
              <table className="min-w-full divide-y divide-[#2d2d2d] text-left text-xs">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 bg-[#222] font-normal text-[#adf73f]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-t border-[#262626] text-gray-300 font-normal">
              {children}
            </td>
          ),
          code({ className, children }) {
            const isInline =
              !className &&
              typeof children === 'string' &&
              !children.includes('\n');
            return isInline ? (
              <code
                className="px-1.5 py-0.5 rounded text-xs font-mono bg-[#242424] text-[#adf73f] border border-[#333]"
              >
                {children}
              </code>
            ) : (
              <code
                className="block bg-[#121212] p-3 rounded-lg text-xs font-mono text-gray-200 overflow-x-auto border border-[#2a2a2a] my-2 leading-normal"
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="bg-[#121212] rounded-lg overflow-x-auto my-2 border border-[#2a2a2a]">
              {children}
            </pre>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#adf73f] hover:underline font-normal"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>

      {isGenerating && (
        <span className="inline-flex items-center gap-1 ml-1.5 align-middle">
          <span className="w-1.5 h-1.5 rounded-full bg-[#adf73f] animate-pulse"></span>
        </span>
      )}
    </div>
  );
}
