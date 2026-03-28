"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getPosts, WPPost, WordPressError } from "../lib/wordpress";
import { sanitizeHTML } from "../lib/sanitize";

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

export default function Home() {
  const [posts, setPosts] = useState<WPPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getPosts()
      .then((data) => {
        if (!isMounted) return;
        setPosts(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err instanceof WordPressError) {
          setError(err.message);
        } else {
          setError("Unable to load posts. Please try again later.");
          console.error(err);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 text-slate-900 dark:bg-black dark:text-zinc-100">
      <main className="mx-auto w-full max-w-6xl space-y-8">
        <header className="space-y-3 rounded-3xl bg-white/90 p-8 shadow-lg shadow-zinc-200/40 dark:bg-zinc-950/90 dark:shadow-black/20">
          <p className="text-sm uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
            Headless WordPress Blog
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Latest posts from your WordPress REST API
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            This homepage uses a reusable WordPress fetch service with loading and error handling.
          </p>
        </header>

        {loading ? (
          <section className="rounded-3xl bg-white/90 p-12 text-center shadow-lg shadow-zinc-200/40 dark:bg-zinc-950/90 dark:shadow-black/20">
            <p className="text-xl font-medium text-zinc-700 dark:text-zinc-300">Loading posts…</p>
          </section>
        ) : error ? (
          <section className="rounded-3xl bg-rose-50 p-8 text-center text-rose-800 shadow-lg shadow-rose-100/80 dark:bg-rose-950/80 dark:text-rose-200">
            <h2 className="text-2xl font-semibold">Unable to load posts</h2>
            <p className="mt-2 text-base">{error}</p>
          </section>
        ) : posts.length === 0 ? (
          <section className="rounded-3xl bg-white/90 p-8 text-center shadow-lg shadow-zinc-200/40 dark:bg-zinc-950/90 dark:shadow-black/20">
            <h2 className="text-2xl font-semibold">No posts available</h2>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Check your API endpoint or update `WORDPRESS_API_URL` in `.env.local`.
            </p>
          </section>
        ) : (
          <section className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => {
              const featuredImage = getFeaturedImage(post);

              return (
                <Link
                  key={post.id}
                  href={`/posts/${post.slug}`}
                  className="group"
                  aria-label={`View post ${post.title.rendered}`}
                >
                  <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white/90 shadow-lg shadow-zinc-200/40 transition duration-200 hover:-translate-y-1 hover:shadow-zinc-300/40 dark:bg-zinc-950/90 dark:shadow-black/20">
                  {featuredImage ? (
                    <div className="relative h-72 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                      <Image
                        src={featuredImage.src}
                        alt={featuredImage.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-72 items-center justify-center bg-zinc-100 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                      No featured image available
                    </div>
                  )}

                  <div className="space-y-4 p-6">
                    <h2
                      className="text-2xl font-semibold leading-tight"
                      dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.title.rendered) }}
                    />
                    <div
                      className="prose max-w-none text-zinc-700 dark:prose-invert dark:text-zinc-300"
                      dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.excerpt.rendered) }}
                    />
                  </div>
                </article>
              </Link>
            );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
