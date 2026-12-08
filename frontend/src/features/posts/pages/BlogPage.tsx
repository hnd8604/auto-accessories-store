import { StoreLayout } from "@/app/components/StoreLayout";
import { Blog } from "@/features/posts/components/Blog";

const BlogPage = () => {
  return (
    <StoreLayout>
      <Blog variant="page" />
    </StoreLayout>
  );
};

export default BlogPage;
