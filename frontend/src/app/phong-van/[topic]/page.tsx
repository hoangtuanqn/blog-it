import { redirect } from 'next/navigation';

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  redirect(`/phong-van#${encodeURIComponent(topic)}`);
}
