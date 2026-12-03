import type { Metadata } from "next";

import { UploadReaderView } from "@/components/app/upload-reader-view";

export const metadata: Metadata = { title: "My book" };

export default async function UploadReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UploadReaderView key={id} id={id} />;
}
