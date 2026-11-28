import React from 'react';
import { ErpShell } from '@/components/erp/ErpWorkspace';

export default function PrototypeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ErpShell>{children}</ErpShell>;
}
