import type { Metadata } from "next";
import { Suspense } from "react";
import { WebsiteBuilder } from "./website-builder";

export const metadata: Metadata = {
  title: "Create your website · Creators.app",
};

export default function CreateWebsitePage() {
  return (
    <Suspense>
      <WebsiteBuilder />
    </Suspense>
  );
}
