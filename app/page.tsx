import type { Metadata } from "next";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { GitHub } from "@/components/github";
import { Hero } from "@/components/hero";
import { Tools } from "@/components/tools";
import { Work } from "@/components/work";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Work />
      <Tools />
      <GitHub />
      <Contact />
    </>
  );
}
