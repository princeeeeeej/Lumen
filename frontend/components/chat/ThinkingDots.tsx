'use client';

export default function ThinkingDots() {
  return (
    <div className="flex items-center gap-2 py-1.5 px-1 font-sans">
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#adf73f] animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-2 h-2 rounded-full bg-[#adf73f] animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-2 h-2 rounded-full bg-[#adf73f] animate-bounce"></span>
      </div>
      <span className="text-xs text-gray-400 animate-pulse ml-1 font-normal">
        Thinking...
      </span>
    </div>
  );
}
