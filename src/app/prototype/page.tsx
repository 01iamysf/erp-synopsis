import type { Metadata } from 'next';
import { ErpModuleView } from '@/components/erp/ErpWorkspace';

export const metadata: Metadata = {
  title: 'Interactive Prototype',
};

export default function PrototypeIndexPage() {
  return <ErpModuleView module="dashboard" />;
}
