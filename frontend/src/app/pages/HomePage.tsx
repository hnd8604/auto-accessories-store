import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { StoreLayout } from "@/app/components/StoreLayout";
import { StorePromises } from "@/app/components/StorePromises";
import { Contact } from "@/app/components/Contact";
import { HeroSlider } from "@/features/banners/components/HeroSlider";
import { CategoryIndex } from "@/features/products/components/CategoryIndex";
import { Products } from "@/features/products/components/Products";
import { Services } from "@/features/services/components/Services";
import { Blog } from "@/features/posts/components/Blog";

/**
 * Home page order follows what a shopper does: see what's on offer, pick a
 * category, browse products, then book installation, read up, or get in touch.
 */
const HomePage = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <StoreLayout showChat>
      <main>
        <HeroSlider />
        <StorePromises />
        <CategoryIndex />
        <Products perCategoryLimit={12} maxCategoryRows={4} />
        <Services />
        <Blog variant="home" />
        <Contact />
      </main>
    </StoreLayout>
  );
};

export default HomePage;
