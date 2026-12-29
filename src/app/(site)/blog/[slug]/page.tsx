import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedPostBySlug } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { MarkdownView } from "@/components/ui/MarkdownView";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      <header className="space-y-4">
        <span className="inline-flex rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#00D4FF]">
          {post.category}
        </span>
        <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
          {post.title}
        </h1>
        <p className="text-lg text-[#F4F7FC]/75">{post.excerpt}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-white/55">
          <span>By {post.authorName}</span>
          <span>·</span>
          <span>{formatDate(post.publishedAt || post.createdAt)}</span>
          {post.tags.map((tag) => (
            <span key={tag} className="rounded-md bg-white/5 px-2 py-0.5 text-[#FFA800]">
              #{tag}
            </span>
          ))}
        </div>
      </header>

      <LuxuryCard tilt={false} className="mt-10 p-7 sm:p-10">
        <MarkdownView content={post.content} />
      </LuxuryCard>

      <div className="mt-10 flex justify-between">
        <Link href="/blog" className="btn-ghost px-5 py-2.5 text-sm">
          ← All Insights
        </Link>
        <Link href="/pricing" className="btn-luxury px-6 py-2.5 text-sm">
          Estimate a Project
        </Link>
      </div>
    </article>
  );
}
