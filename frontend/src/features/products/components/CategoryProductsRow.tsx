import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";
import {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { CategoriesApi } from "@/features/categories/api/categories";
import { ProductsApi } from "@/features/products/api";
import type { BrandResponse, ProductResponse } from "@/features/products/types";
import { useProductPrimaryImages } from "../hooks/useProductPrimaryImages";

const EMPTY_BRANDS: BrandResponse[] = [];

export const CategoryProductsRow = ({
  categoryId,
  categoryName,
  categorySlug,
  perCategoryLimit,
  scrollToProductId,
  scrollToCategory,
  renderProduct,
}: {
  categoryId: number;
  categoryName: string;
  categorySlug?: string;
  perCategoryLimit: number;
  scrollToProductId?: number;
  scrollToCategory?: string;
  renderProduct: (product: ProductResponse) => React.ReactNode;
}) => {
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const hasAutoScrolled = useRef(false);

  const { data: categoryBrandsData } = useQuery({
    queryKey: ["category-brands", categoryId],
    queryFn: () => CategoriesApi.getBrandsByCategory(categoryId),
  });

  const brands: BrandResponse[] = categoryBrandsData?.result ?? EMPTY_BRANDS;
  const selectedBrand = brands.find((brand) => brand.id === selectedBrandId);

  useEffect(() => {
    if (!selectedBrandId) {
      return;
    }
    if (!brands.some((brand) => brand.id === selectedBrandId)) {
      setSelectedBrandId(null);
    }
  }, [brands, selectedBrandId]);

  const { data: productsData, isLoading, isFetching } = useQuery({
    queryKey: [
      "products",
      "category",
      categoryName,
      selectedBrand?.name,
      { page: 0, size: perCategoryLimit },
    ],
    queryFn: () =>
      ProductsApi.search(
        {
          category: categoryName,
          ...(selectedBrand?.name && { brand: selectedBrand.name }),
        },
        { page: 0, size: perCategoryLimit }
      ),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: (previousData) => previousData,
  });

  const products = productsData?.result?.content ?? [];
  const { imageUrls, isFetching: loadingImages } = useProductPrimaryImages(
    products.map((product) => product.id)
  );
  const displayProducts = products.map((product) => ({
    ...product,
    primaryImageUrl: imageUrls[product.id] ?? product.primaryImageUrl,
  }));
  const shouldScroll =
    !!scrollToProductId && (!scrollToCategory || scrollToCategory === categoryName);
  const targetIndex = shouldScroll
    ? displayProducts.findIndex((product) => product.id === scrollToProductId)
    : -1;

  useEffect(() => {
    if (!shouldScroll || targetIndex < 0 || hasAutoScrolled.current) {
      return;
    }

    rowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    carouselApi?.scrollTo(targetIndex);
    hasAutoScrolled.current = true;
  }, [shouldScroll, targetIndex, carouselApi]);

  if (isLoading && products.length === 0) {
    return (
      <div className="space-y-4 py-10">
        <div className="h-6 w-48 bg-muted rounded" />
        <div className="h-48 bg-muted/60 rounded-lg" />
      </div>
    );
  }

  if (!isFetching && displayProducts.length === 0) {
    return null;
  }

  return (
    <div ref={rowRef} className="space-y-5 py-10 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <h3 className="font-display text-2xl md:text-[1.75rem] font-semibold leading-none">{categoryName}</h3>
        <div className="flex items-center gap-4 text-sm">
          {isFetching && loadingImages && (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />Đang tải
            </span>
          )}
          {categorySlug && (
            <Link to={`/products?category=${categorySlug}`} className="font-medium text-foreground underline-offset-4 hover:underline">
              Xem tất cả {categoryName.toLowerCase()}
            </Link>
          )}
        </div>
      </div>

      {brands.length > 1 && (
        <div role="group" aria-label={`Lọc ${categoryName} theo thương hiệu`} className="-mx-4 px-4 flex gap-2 overflow-x-auto pb-1">
          {[{ id: null as number | null, name: "Tất cả" }, ...brands].map((brand) => (
            <button
              key={brand.id ?? "all"}
              onClick={() => setSelectedBrandId(brand.id)}
              aria-pressed={selectedBrandId === brand.id}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3.5 text-sm transition-colors",
                selectedBrandId === brand.id
                  ? "border-ink bg-ink text-white"
                  : "border-border bg-background text-foreground/80 hover:border-foreground/40",
              )}
            >
              {brand.name}
            </button>
          ))}
        </div>
      )}

      <Carousel
        opts={{ align: "start", slidesToScroll: 1 }}
        className="px-10 sm:px-12"
        setApi={setCarouselApi}
      >
        <CarouselContent>
          {displayProducts.map((product) => (
            <CarouselItem key={product.id} className="basis-1/2 sm:basis-1/3 lg:basis-1/4 xl:basis-1/5">
              {renderProduct(product)}
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-2 sm:-left-6" />
        <CarouselNext className="-right-2 sm:-right-6" />
      </Carousel>
    </div>
  );
};
