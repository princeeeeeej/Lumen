'use client';

import { FileText, MessageSquare } from 'lucide-react';

interface MobileTabsProps {
  activeTab: 'chat' | 'pdf';
  onTabChange: (tab: 'chat' | 'pdf') => void;
}

export default function MobileTabs({
  activeTab,
  onTabChange,
}: MobileTabsProps) {
  return (
    <div className="flex md:hidden border-b border-[#242424] bg-[#111]">
      <button
        onClick={() => onTabChange('chat')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-colors ${
          activeTab === 'chat'
            ? 'text-[#adf73f] border-b-2 border-[#adf73f] bg-[#181818]'
            : 'text-gray-400'
        }`}
      >
        <MessageSquare size={16} />
        Chat Assistant
      </button>
      <button
        onClick={() => onTabChange('pdf')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-colors ${
          activeTab === 'pdf'
            ? 'text-[#adf73f] border-b-2 border-[#adf73f] bg-[#181818]'
            : 'text-gray-400'
        }`}
      >
        <FileText size={16} />
        PDF Document
      </button>
    </div>
  );
}
