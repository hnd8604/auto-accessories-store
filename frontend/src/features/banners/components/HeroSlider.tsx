import { memo, useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import hero1 from "@/assets/hero-interior.jpg";
import hero2 from "@/assets/seats.jpg";
import hero3 from "@/assets/steering-wheel.jpg";
import hero4 from "@/assets/dashboard.jpg";
import { BannersApi } from "@/features/banners/api";
import { cn } from "@/utils/cn";

interface Slide {
  image: string;
  title: string;
  subtitle: string;
  desc: string;
  cta: string;
  redirectUrl?: string;
}

/** Shown only when no banner is active in the admin. */
const defaultSlides: Slide[] = [
  {
    image: hero1,
    title: "Phụ kiện ô tô chính hãng",
    subtitle: "Bảo hành đầy đủ theo hãng",
    desc: "Camera hành trình, màn hình Android, đèn, âm thanh và hàng trăm phụ kiện cho mọi dòng xe.",
    cta: "Xem sản phẩm",
    redirectUrl: "/products",
  },
  {
    image: hero2,
    title: "Thảm lót và nội thất",
    subtitle: "Vừa khít từng dòng xe",
    desc: "Thảm lót sàn, bọc ghế và phụ kiện nội thất giúp khoang xe gọn gàng, sạch sẽ.",
    cta: "Xem sản phẩm",
    redirectUrl: "/products?category=tham-lot-san-noi-that",
  },
  {
    image: hero3,
    title: "Chăm sóc xe",
    subtitle: "Bền đẹp mỗi ngày",
    desc: "Dung dịch vệ sinh, phủ bóng và dụng cụ chăm sóc xe từ các thương hiệu uy tín.",
    cta: "Xem sản phẩm",
    redirectUrl: "/products?category=cham-soc-ve-sinh-xe",
  },
  {
    image: hero4,
    title: "Màn hình và camera",
    subtitle: "Lắp đặt tận nơi",
    desc: "Màn hình Android, camera hành trình và cảm biến lùi, lắp gọn gàng, giữ nguyên điện zin.",
    cta: "Xem sản phẩm",
    redirectUrl: "/products?category=man-hinh-android-o-to",
  },
];

const AUTOPLAY_INTERVAL = 6000;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export const HeroSlider = memo(() => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);

  const { data: bannersData } = useQuery({
    queryKey: ["active-banners"],
    queryFn: BannersApi.getActive,
    staleTime: 5 * 60 * 1000,
  });

  const apiSlides: Slide[] = (bannersData?.result || []).map((banner) => ({
    image: banner.imageUrl,
    title: banner.title || "AutoLux",
    subtitle: banner.subtitle || "",
    // altText often repeats the title; showing it again under the heading reads as a duplicate.
    desc:
      banner.altText && banner.altText.trim().toLowerCase() !== (banner.title ?? "").trim().toLowerCase()
        ? banner.altText
        : "",
    cta: banner.buttonText || "Xem chi tiết",
    redirectUrl: banner.redirectUrl,
  }));

  const slides = apiSlides.length > 0 ? apiSlides : defaultSlides;
  const count = slides.length;
  const index = current % count;
  const slide = slides[index];

  const goTo = useCallback((next: number) => setCurrent((next + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setTimeout(() => setCurrent((value) => (value + 1) % count), AUTOPLAY_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [paused, count, current]);

  const isExternal = slide.redirectUrl?.startsWith("http");

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Chương trình nổi bật"
      className="relative h-[440px] md:h-[520px] overflow-hidden bg-asphalt text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(prefersReducedMotion())}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(prefersReducedMotion())}
    >
      {slides.map((item, idx) => (
        <img
          key={idx}
          src={item.image}
          alt=""
          aria-hidden
          loading={idx === 0 ? "eager" : "lazy"}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            idx === index ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      {/* Keeps the text column readable even when the banner image carries its own artwork. */}
      <div className="absolute inset-0 bg-[hsl(var(--asphalt)/0.85)] md:bg-transparent md:bg-gradient-to-r md:from-[hsl(var(--asphalt))] md:via-[hsl(var(--asphalt)/0.85)] md:to-[hsl(var(--asphalt)/0.3)]" />

      <div className="relative container mx-auto px-4 h-full flex items-center">
        <div key={index} className="max-w-xl animate-in fade-in slide-in-from-bottom-2 duration-500" aria-live="polite">
          <h1 className="font-display text-4xl md:text-6xl font-semibold leading-[0.95]">{slide.title}</h1>
          {slide.subtitle && (
            <p className="mt-4 text-lg md:text-xl font-medium text-white/90">{slide.subtitle}</p>
          )}
          {slide.desc && <p className="mt-3 text-base text-white/70 leading-relaxed max-w-md">{slide.desc}</p>}
          {slide.redirectUrl && (
            isExternal ? (
              <a href={slide.redirectUrl} className="mt-8 inline-flex h-12 items-center rounded-md bg-primary px-6 font-semibold hover:bg-primary/90">
                {slide.cta}
              </a>
            ) : (
              <Link to={slide.redirectUrl} className="mt-8 inline-flex h-12 items-center rounded-md bg-primary px-6 font-semibold hover:bg-primary/90">
                {slide.cta}
              </Link>
            )
          )}
        </div>
      </div>

      {count > 1 && (
        <div className="absolute bottom-6 inset-x-0">
          <div className="container mx-auto px-4 flex items-center gap-4">
            <div className="flex gap-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => goTo(idx)}
                  aria-label={`Đến banner ${idx + 1}`}
                  aria-current={idx === index}
                  className="group py-2"
                >
                  <span className={cn("block h-1 rounded-full transition-all", idx === index ? "w-10 bg-white" : "w-5 bg-white/40 group-hover:bg-white/70")} />
                </button>
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <button onClick={() => goTo(index - 1)} aria-label="Banner trước" className="grid h-10 w-10 place-items-center rounded-md border border-white/25 hover:bg-white/10">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button onClick={() => goTo(index + 1)} aria-label="Banner tiếp theo" className="grid h-10 w-10 place-items-center rounded-md border border-white/25 hover:bg-white/10">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});

HeroSlider.displayName = "HeroSlider";
