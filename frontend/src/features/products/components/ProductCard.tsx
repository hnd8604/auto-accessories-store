import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/hooks/useCart";
import { formatPrice } from "@/utils/formatPrice";
import type { ProductResponse } from "../types";

const FALLBACK_IMAGE = "https://placehold.co/600x600?text=No+Image";

export function ProductCard({ product }: { product: ProductResponse }) {
  const { addToCart } = useCart();
  const detailPath = `/products/${product.slug}`;
  const returnTo = { productId: product.id, categoryName: product.categoryName };
  const inStock = product.stockQuantity > 0;
  const imageSrc =
    product.primaryImageUrl || product.images?.find((image) => image.isPrimary)?.imageUrl || FALLBACK_IMAGE;

  return (
    <article className="group relative h-full flex flex-col rounded-lg border bg-card overflow-hidden transition-colors hover:border-foreground/30">
      <div className="aspect-square w-full overflow-hidden bg-concrete">
        <img
          src={imageSrc}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(event) => {
            if (event.currentTarget.src !== FALLBACK_IMAGE) event.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <div className="min-h-[2.6em]">
          {product.brandName && <p className="text-xs text-muted-foreground mb-0.5">{product.brandName}</p>}
          <h3 className="font-sans text-sm font-medium leading-snug line-clamp-2 tracking-normal">
            {/* Stretched link: the whole card opens the product; the cart button sits above it. */}
            <Link to={detailPath} state={{ returnTo }} className="after:absolute after:inset-0 group-hover:underline underline-offset-2">
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-semibold tabular-nums text-primary">{formatPrice(product.unitPrice)}</p>
            <p className={inStock ? "text-xs text-muted-foreground" : "text-xs font-medium text-destructive"}>
              {inStock ? "Còn hàng" : "Hết hàng"}
            </p>
          </div>
          <Button
            size="icon"
            variant="outline"
            className="relative z-10 h-9 w-9 shrink-0 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            onClick={() => { void addToCart(product.id, 1); }}
            disabled={!inStock}
            aria-label={`Thêm ${product.name} vào giỏ`}
            title="Thêm vào giỏ"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
