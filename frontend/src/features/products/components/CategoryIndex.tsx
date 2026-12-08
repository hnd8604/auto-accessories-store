import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BatteryCharging,
  Cctv,
  Droplets,
  Grid2x2,
  Lightbulb,
  type LucideIcon,
  MonitorSmartphone,
  Package,
  Radar,
  Smartphone,
  Speaker,
  SunDim,
  Wind,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoriesApi } from "@/features/categories/api/categories";

/** Icon per category slug keyword; unknown categories fall back to a parcel. */
const ICON_RULES: Array<[RegExp, LucideIcon]> = [
  [/camera-hanh-trinh/, Cctv],
  [/man-hinh/, MonitorSmartphone],
  [/cam-bien|camera-lui/, Radar],
  [/den/, Lightbulb],
  [/am-thanh|loa/, Speaker],
  [/dien-tu|sac/, Smartphone],
  [/cham-soc|ve-sinh/, Droplets],
  [/tham|noi-that/, Grid2x2],
  [/gat-mua|phu-tung/, Wind],
  [/cuu-ho|dung-cu/, BatteryCharging],
  [/phim|cach-nhiet/, SunDim],
];

function iconFor(slug = ""): LucideIcon {
  return ICON_RULES.find(([pattern]) => pattern.test(slug))?.[1] ?? Package;
}

export function CategoryIndex() {
  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: CategoriesApi.getAll,
    staleTime: 5 * 60 * 1000,
  });
  const categories = data?.result ?? [];
  const total = categories.reduce((sum, category) => sum + (category.productCount ?? 0), 0);

  if (!isLoading && categories.length === 0) return null;

  return (
    <section aria-labelledby="category-index" className="bg-concrete py-14 md:py-20">
      <div className="container mx-auto px-4">
        <SectionHeading
          id="category-index"
          title="Mua theo danh mục"
          description="Chọn nhóm phụ kiện bạn cần. Mỗi danh mục có đủ thương hiệu và mức giá để so sánh."
        />

        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px overflow-hidden rounded-lg border bg-border">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <li key={i} className="bg-card p-5"><Skeleton className="h-24 w-full" /></li>
              ))
            : categories.map((category) => {
                const Icon = iconFor(category.slug);
                return (
                  <li key={category.id} className="bg-card">
                    <Link
                      to={`/products?category=${category.slug}`}
                      className="group flex h-full flex-col gap-4 p-5 md:p-6 hover:bg-background focus-visible:outline-offset-[-2px]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Icon className="h-7 w-7 text-foreground/70 transition-colors group-hover:text-primary" strokeWidth={1.5} />
                        <span className="text-sm tabular-nums text-muted-foreground">{category.productCount}</span>
                      </div>
                      <div>
                        <h3 className="font-display text-xl md:text-2xl font-semibold leading-tight group-hover:text-primary transition-colors">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="mt-1.5 hidden md:block text-sm text-muted-foreground leading-snug line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
          {!isLoading && (
            <li className="bg-ink text-white">
              <Link to="/products" className="group flex h-full flex-col justify-between gap-4 p-5 md:p-6 hover:bg-ink/90">
                <Package className="h-7 w-7 text-white/70" strokeWidth={1.5} />
                <div>
                  <h3 className="font-display text-xl md:text-2xl font-semibold leading-tight">Tất cả sản phẩm</h3>
                  <p className="mt-1.5 text-sm text-white/70">{total} sản phẩm trong cửa hàng</p>
                </div>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
