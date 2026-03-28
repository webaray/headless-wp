import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, WPPost } from "../../../lib/wordpress";
import { extractText, sanitizeHTML } from "../../../lib/sanitize";

export const dynamic = "force-dynamic";

function getFeaturedImage(post: WPPost) {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media || !media.source_url) {
    return null;
  }

  return {
    src: media.source_url,
    alt: media.alt_text || post.title.rendered,
    width: media.media_details?.width ?? 1200,
    height: media.media_details?.height ?? 675,
  };
}

type PostPageProps = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    return {
      title: "Post not found",
    };
  }

  const title = extractText(post.title.rendered, 80) || "WordPress Blog Post";
  const description =
    extractText(post.excerpt.rendered, 160) || extractText(post.content.rendered, 160);
  const image = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/posts/${post.slug}`
    : undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      images: image
        ? [
            {
              url: image,
              alt: extractText(post.title.rendered, 80),
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const featuredImage = getFeaturedImage(post);

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 text-slate-900 dark:bg-black dark:text-zinc-100">
      <main className="mx-auto w-full max-w-5xl space-y-8">
        <div className="flex items-center justify-between rounded-3xl bg-white/90 p-6 shadow-lg shadow-zinc-200/40 dark:bg-zinc-950/90 dark:shadow-black/20">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
              WordPress Post
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              <span dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.title.rendered) }} />
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
          >
            ← Back to home
          </Link>
        </div>

        {featuredImage ? (
          <div className="relative overflow-hidden rounded-3xl bg-zinc-100 shadow-lg shadow-zinc-200/40 dark:bg-zinc-900 dark:shadow-black/20" style={{ minHeight: 360 }}>
            <Image
              src={featuredImage.src}
              alt={featuredImage.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 800px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex min-h-[360px] items-center justify-center rounded-3xl bg-zinc-100 text-zinc-500 shadow-lg shadow-zinc-200/40 dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-black/20">
            No featured image available
          </div>
        )}

        <article className="rounded-3xl bg-white/90 p-8 shadow-lg shadow-zinc-200/40 dark:bg-zinc-950/90 dark:shadow-black/20">
          <div
            className="prose max-w-none prose-lg prose-zinc dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.content.rendered) }}
          />
        </article>
      </main>
    </div>
  );
}
