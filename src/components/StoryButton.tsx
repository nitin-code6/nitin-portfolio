'use client';
import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { Play } from 'lucide-react';

// Only downloaded when someone asks for it
const Story = dynamic(() => import('./Story'), { ssr: false });

export default function StoryButton({ className }: { className: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Play size={15} fill="currentColor" /> My story
      </button>
      {open && <Story onClose={close} />}
    </>
  );
}
