import { useCallback, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { StoreLayout } from "@/app/components/StoreLayout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CategoriesApi } from "@/features/categories/api/categories";
import { cn } from "@/utils/cn";
import { ProductFilters } from "../components/ProductFilters";
import { Products } from "../components/Products";
import type { ProductSearchRequest } from "../types";

export default function ProductCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get("search")?.trim() ?? "";
  const categorySlug = searchParams.get("category") ?? "";
  const [filters, setFilters] = useState<ProductSearchRequest>(() => (keyword ? { keyword } : {}));
  const [sortBy, setSortBy] = useState("featured");

  const { data: categoriesData } = useQuery({ queryKey: ["categories"], queryFn: CategoriesApi.getAll });
  const categories = useMemo(() => categoriesData?.result ?? [], [categoriesData]);
  const activeCategory = categories.find((category) => category.slug === categorySlug);

  const updateParams = useCallback((patch: Record<string, string | null>) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleSearch = useCallback((next: ProductSearchRequest) => {
    setFilters(next);
    if ((next.keyword ?? "") !== (searchParams.get("search") ?? "")) {
      updateParams({ search: next.keyword ?? null });
    }
  }, [searchParams, updateParams]);

  const handleCategoryChange = useCallback((id: number | null) => {
    const slug = id ? categories.find((category) => Number(category.id) === id)?.slug : null;
    updateParams({ category: slug ?? null });
  }, [categories, updateParams]);

  const title = keyword
    ? `Kết quả cho “${keyword}”`
    : activeCategory?.name ?? "Tất cả sản phẩm";

  const tabClass = (active: boolean) => cn(
    "relative inline-flex h-11 shrink-0 items-center px-3.5 text-sm font-medium text-foreground/70 hover:text-foreground",
    active && "text-foreground after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:bg-primary",
  );

  return (
    <StoreLayout>
      <main>
        <div className="bg-concrete">
          <div className="container mx-auto px-4 pt-8 md:pt-10">
            <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground">Trang chủ</Link>
              <span className="mx-2">/</span>
              {activeCategory ? (
                <>
                  <Link to="/products" className="hover:text-foreground">Sản phẩm</Link>
                  <span className="mx-2">/</span>
                  <span className="text-foreground">{activeCategory.name}</span>
                </>
              ) : (
                <span className="text-foreground">Sản phẩm</span>
              )}
            </nav>
            <SectionHeading as="h1" title={title} description={!keyword ? activeCategory?.description : undefined} className="mb-6" />

            <nav aria-label="Danh mục sản phẩm" className="-mx-4 px-4 flex overflow-x-auto">
              <Link to="/products" className={tabClass(!activeCategory)} aria-current={!activeCategory ? "page" : undefined}>
                Tất cả
              </Link>
              {categories.map((category) => {
                const active = category.slug === categorySlug;
                return (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.slug}`}
                    className={tabClass(active)}
                    aria-current={active ? "page" : undefined}
                  >
                    {category.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <ProductFilters
          initialKeyword={keyword}
          onSearch={handleSearch}
          onSort={setSortBy}
          categoryId={activeCategory ? Number(activeCategory.id) : null}
          onCategoryChange={handleCategoryChange}
        />
        <Products
          layout="grid"
          showHeader={false}
          showViewAll={false}
          enablePagination
          pageSize={24}
          searchParams={filters}
          sortBy={sortBy}
        />
      </main>
    </StoreLayout>
  );
}
