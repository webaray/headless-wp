export const WORDPRESS_API_URL =
  process.env.WORDPRESS_API_URL ||
  "https://shop.handcomz.com/wp-json/wp/v2/posts?_embed";

export type WPPost = {
  id: number;
  slug: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url: string;
      alt_text: string;
      media_details?: { width?: number; height?: number };
    }>;
  };
};

export class WordPressError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "WordPressError";
    this.status = status;
  }
}

export async function getPosts(): Promise<WPPost[]> {
  const response = await fetch(WORDPRESS_API_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let message = `WordPress API request failed with status ${response.status}`;

    try {
      const json = JSON.parse(errorBody) as { message?: string };
      if (json?.message) {
        message = json.message;
      }
    } catch {
      // Ignore JSON parse failures and use default message
    }

    throw new WordPressError(message, response.status);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new WordPressError("Unexpected WordPress API response format.");
  }

  return data as WPPost[];
}

export async function getPostBySlug(slug: string): Promise<WPPost | null> {
  const url = new URL(WORDPRESS_API_URL);
  url.searchParams.set("slug", slug);

  const response = await fetch(url.toString(), {
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let message = `WordPress API request failed with status ${response.status}`;

    try {
      const json = JSON.parse(errorBody) as { message?: string };
      if (json?.message) {
        message = json.message;
      }
    } catch {
      // Ignore JSON parse failures and use default message
    }

    throw new WordPressError(message, response.status);
  }

  const data = await response.json();
  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }

  return data[0] as WPPost;
}
