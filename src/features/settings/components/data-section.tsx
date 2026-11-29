'use client';

import { useRef, useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { exportData, importData, resetData } from '@/lib/storage/backup';

/** Back up, restore, or wipe everything Miffy stores in this browser. */
export function DataSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const download = () => {
    const backup = exportData(localStorage);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `study-burrow-backup-${backup.exportedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setNote('Backup downloaded.');
  };

  const restore = async (file: File) => {
    const result = importData(localStorage, await file.text());
    if (!result.ok) return setNote(result.error);
    setNote(`Restored ${result.keys.length} sections. Reloading…`);
    window.setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-text-soft">
        Everything lives in this browser only. Download a backup to keep it safe.
      </p>
      <div className="flex flex-wrap gap-3">
        <PixelButton size="sm" onClick={download}>
          Download backup
        </PixelButton>
        <PixelButton size="sm" onClick={() => fileRef.current?.click()}>
          Restore backup
        </PixelButton>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Choose a backup file"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void restore(f);
            e.target.value = '';
          }}
        />
      </div>
      {confirmReset ? (
        <div className="pixel-border-sm flex flex-col gap-3 bg-paper-2 p-3">
          <p>This erases your tasks, stats, room, and settings. It can’t be undone.</p>
          <div className="flex gap-3">
            <PixelButton
              size="sm"
              variant="primary"
              onClick={() => {
                resetData(localStorage);
                window.location.reload();
              }}
            >
              Erase everything
            </PixelButton>
            <PixelButton size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
              Keep my data
            </PixelButton>
          </div>
        </div>
      ) : (
        <PixelButton size="sm" variant="ghost" className="self-start" onClick={() => setConfirmReset(true)}>
          Reset all data…
        </PixelButton>
      )}
      {note && (
        <p role="status" className="text-sm">
          {note}
        </p>
      )}
    </div>
  );
}
