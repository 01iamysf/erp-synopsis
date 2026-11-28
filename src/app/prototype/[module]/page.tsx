import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ModuleKey } from '@/types/erp';
import { ERP_MODULES } from '@/lib/erp/constants';
import { ErpModuleView } from '@/components/erp/ErpWorkspace';

export function generateStaticParams() {
  return ERP_MODULES.map((m) => ({ module: m.key }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string }>;
}): Promise<Metadata> {
  const { module } = await params;
  const found = ERP_MODULES.find((m) => m.key === module);
  if (!found) return {};
  return { title: found.label };
}

export default async function PrototypeModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const found = ERP_MODULES.find((m) => m.key === module);
  if (!found) {
    notFound();
  }
  return <ErpModuleView module={found.key as ModuleKey} />;
}
