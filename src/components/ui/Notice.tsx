import type { ReactNode } from 'react';

interface NoticeProps {
  children: ReactNode;
  className?: string;
}

export function Notice({ children, className = '' }: NoticeProps) {
  return <div className={`notice ${className}`.trim()}>{children}</div>;
}
