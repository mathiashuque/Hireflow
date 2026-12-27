"use client";

import { motion } from "motion/react";
import type { CandidateNote } from "@/lib/api/candidates";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { EmptyState } from "@/components/ui/EmptyState";
import { useI18n } from "@/i18n/LocaleProvider";

export function CandidateNotesTimeline({ notes }: { notes: CandidateNote[] }) {
  const { dict, formatDateTime } = useI18n();

  if (notes.length === 0) {
    return <EmptyState title={dict.candidates.noNotes} />;
  }

  return (
    <motion.ol initial="hidden" animate="show" variants={staggerContainer} className="ml-1 flex flex-col gap-6 border-l border-border pl-5">
      {notes.map((note) => (
        <motion.li
          key={note.id}
          layout
          variants={staggerItem}
          className="relative"
        >
          <span aria-hidden className="absolute top-1.5 -left-[25px] size-2 rounded-full bg-border-strong" />
          <p className="text-sm leading-6 break-words whitespace-pre-wrap text-text-primary">{note.content}</p>
          <p className="mt-2 text-xs text-text-muted">
            {note.authorDisplayName ?? dict.common.formerMember} · {formatDateTime(note.createdAt)}
          </p>
        </motion.li>
      ))}
    </motion.ol>
  );
}
