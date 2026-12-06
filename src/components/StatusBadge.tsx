import React from 'react';
import { SongStatus } from '../types';

interface StatusBadgeProps {
  status: SongStatus;
  compact?: boolean;
  pill?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  compact = false,
  pill = false,
}) => {
  const radius = pill ? 'rounded-full' : 'rounded-lg';
  const padding = compact ? 'px-2.5 py-0.5 text-label-sm' : 'px-2.5 py-1 text-label-md';
  const iconSize = compact ? 'text-[14px]' : 'text-[15px]';

  if (status === 'Completed') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 ${padding} ${radius} bg-status-completed/15 border border-status-completed/30 text-status-completed font-label-md shrink-0 whitespace-nowrap`}
      >
        <span className={`material-symbols-outlined ${iconSize}`}>check_circle</span>
        <span>Completed</span>
      </span>
    );
  }

  if (status === 'In Progress') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 ${padding} ${radius} bg-status-in-progress/15 border border-status-in-progress/30 text-status-in-progress font-label-md shrink-0 whitespace-nowrap`}
      >
        <span className={`material-symbols-outlined ${iconSize}`}>schedule</span>
        <span>In Progress</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${padding} ${radius} bg-status-draft/15 border border-status-draft/30 text-status-draft font-label-md shrink-0 whitespace-nowrap`}
    >
      <span className={`material-symbols-outlined ${iconSize}`}>edit_note</span>
      <span>Draft</span>
    </span>
  );
};
