import { useEffect, useMemo, useState } from "react";
import { Button, Overlay } from "@novamail/ui";

import type { AttachmentDto } from "@/shared/api/types";
import { useT } from "@/shared/i18n/useT";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ForwardAttachmentsDialog({
  open,
  attachments,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  attachments: AttachmentDto[];
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: (selectedIds: string[]) => void;
}) {
  const t = useT();
  const allIds = useMemo(() => attachments.map((a) => a.id), [attachments]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(allIds));

  useEffect(() => {
    if (!open) return;
    setSelected(new Set(attachments.map((a) => a.id)));
  }, [open, attachments]);

  if (!open) return null;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <Overlay
      className="z-[70]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forward-attach-title"
    >
      <div className="nova-fade-in w-full max-w-md rounded-[var(--nova-radius-lg)] border border-[var(--nova-border)] bg-[var(--nova-surface)] p-5 shadow-[var(--nova-shadow)]">
        <h2
          id="forward-attach-title"
          className="font-[family-name:var(--nova-font-display)] text-xl"
        >
          {t("forwardIncludeAttachmentsTitle")}
        </h2>
        <p className="mt-2 text-sm text-[var(--nova-ink-muted)]">
          {t("forwardIncludeAttachmentsBody")}
        </p>

        <div className="mt-3 flex gap-2 text-xs">
          <button
            type="button"
            className="text-[var(--nova-accent)]"
            onClick={() => setSelected(new Set(allIds))}
          >
            {t("forwardSelectAll")}
          </button>
          <span aria-hidden className="text-[var(--nova-ink-muted)]">
            ·
          </span>
          <button
            type="button"
            className="text-[var(--nova-accent)]"
            onClick={() => setSelected(new Set())}
          >
            {t("forwardSelectNone")}
          </button>
        </div>

        <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto rounded-[var(--nova-radius-md)] border border-[var(--nova-border)] p-2">
          {attachments.map((attachment) => {
            const checked = selected.has(attachment.id);
            return (
              <li key={attachment.id}>
                <label className="flex cursor-pointer items-start gap-2 rounded-[var(--nova-radius-sm)] px-2 py-1.5 hover:bg-[var(--nova-surface-2)]">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={checked}
                    onChange={() => toggle(attachment.id)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {attachment.filename}
                    </span>
                    <span className="block text-xs text-[var(--nova-ink-muted)]">
                      {formatSize(attachment.size)}
                      {attachment.mime ? ` · ${attachment.mime}` : ""}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>

        {error ? (
          <p className="mt-3 text-sm text-[var(--nova-danger)]" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={onCancel}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => onConfirm([])}
          >
            {t("forwardWithoutAttachments")}
          </Button>
          <Button
            type="button"
            disabled={busy || selected.size === 0}
            onClick={() => onConfirm([...selected])}
          >
            {busy ? t("working") : t("forwardWithSelected")}
          </Button>
        </div>
      </div>
    </Overlay>
  );
}
