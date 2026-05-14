import type { ReactNode } from 'react'

export function PanelShell({ children }: { children: ReactNode }) {
  return <div className="space-y-3">{children}</div>
}

