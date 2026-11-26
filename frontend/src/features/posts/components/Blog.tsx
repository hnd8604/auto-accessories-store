import { memo, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PostCategoriesApi, PostsApi } from "@/features/posts/api";
import type { PostResponse } from "@/features/posts/types";
import { cn } from "@/utils/cn";

const ALL = "__all__";
const HOME_LIMIT = 3;

function formatDate(dateString?: string) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" });
}

function PostCard({ post }: { post: PostResponse }) {
  return (
    <article className="group relative flex flex-col">
      <div className="aspect-[16/10] overflow-hidden rounded-lg bg-concrete">
        {post.thumbnailUrl ? (
          <img src={post.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center">
            <FileText className="h-10 w-10 text-muted-foreground/50" strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="pt-4">
        <p className="text-sm text-muted-foreground">
          {[post.categoryName, formatDate(post.createdAt)].filter(Boolean).join(", ")}
        </p>
        <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug line-clamp-2">
          <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4">
            {post.title}
          </Link>
        </h3>
        {post.shortDescription && (
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2">{post.shortDescription}</p>
        )}
      </div>
    </article>
  );
}

interface BlogProps {
  /** "home": latest posts teaser. "page": the full /blog listing with category tabs. */
  variant?: "home" | "page";
}

export const Blog = memo(({ variant = "page" }: BlogProps) => {
  const isHome = variant === "home";
  const [selectedCategory, setSelectedCategory] = useState(ALL);

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ["posts", "published"],
    queryFn: () => PostsApi.getPublished({ page: 0, size: 20 }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["post-categories"],
    queryFn: () => PostCategoriesApi.getAll(),
    enabled: !isHome,
  });

  const posts = useMemo(() => postsData?.result?.content || [], [postsData]);
  const categories = categoriesData?.result || [];

  const visiblePosts = useMemo(() => {
    if (isHome) return posts.slice(0, HOME_LIMIT);
    return selectedCategory === ALL ? posts : posts.filter((post) => post.categoryName === selectedCategory);
  }, [isHome, posts, selectedCategory]);

  if (isHome && !postsLoading && posts.length === 0) return null;

  return (
    <section aria-labelledby="blog-title" className={cn("py-14 md:py-20", !isHome && "pt-10 md:pt-12")}>
      <div className="container mx-auto px-4">
        <SectionHeading
          as={isHome ? "h2" : "h1"}
          id="blog-title"
          title={isHome ? "Kinh nghiệm và tin tức" : "Blog AutoLux"}
          description="Hướng dẫn chọn phụ kiện, mẹo bảo dưỡng và tin tức mới về xe."
          action={isHome && (
            <Button asChild variant="outline"><Link to="/blog">Xem tất cả bài viết</Link></Button>
          )}
        />

        {!isHome && categories.length > 0 && (
          <div role="tablist" aria-label="Chủ đề bài viết" className="-mx-4 px-4 mb-10 flex gap-1 overflow-x-auto border-b">
            {[{ id: ALL, name: "Tất cả" }, ...categories.map((c) => ({ id: c.name, name: c.name }))].map((category) => (
              <button
                key={category.id}
                role="tab"
                aria-selected={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  "relative h-11 shrink-0 px-4 text-sm font-medium text-foreground/70 hover:text-foreground",
                  selectedCategory === category.id && "text-foreground after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:bg-primary",
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {postsLoading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[16/10] w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : visiblePosts.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">Chủ đề này chưa có bài viết nào.</p>
        ) : (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        )}
      </div>
    </section>
  );
});

Blog.displayName = "Blog";
