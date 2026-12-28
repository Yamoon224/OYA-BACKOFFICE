import { ResourceEditor } from '@/features/catalog/ResourceEditor';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <ResourceEditor id={Number(id)} />;
}
