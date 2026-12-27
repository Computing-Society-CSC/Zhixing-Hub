import { notFound } from "next/navigation";
import { projects } from "../../../lib/projects";
import Profile from "./profile";
export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!projects.some((p) => p.id === id)) notFound();
  return <Profile id={id} />;
}
