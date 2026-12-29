import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedPosts } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Engineering Insights",
  description: "Technical playbooks, AI architecture notes, and SEO strategies from SSL Logics.",
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
          Dispatches
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Engineering &amp; Growth Insights
        </h1>
      </div>

      {posts.length === 0 ? (
        <LuxuryCard tilt={false} className="mt-12 p-10 text-center">
          <p className="font-display text-xl font-bold text-white">Articles Coming Soon</p>
          <p className="mt-2 text-sm text-white/70">
            Publish your first markdown post from Admin → Content → Blog Posts.
          </p>
        </LuxuryCard>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
              <LuxuryCard className="flex h-full flex-col justify-between p-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFA800]">
                    {post.category}
                  </span>
                  <h2 className="mt-2 font-display text-xl font-bold text-white group-hover:text-[#00D4FF]">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#F4F7FC]/75">{post.excerpt}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/55">
                  <span>
                    {post.authorName} · {formatDate(post.publishedAt || post.createdAt)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#00D4FF]" />
                </div>
              </LuxuryCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
