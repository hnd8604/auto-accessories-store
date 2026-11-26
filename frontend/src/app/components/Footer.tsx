import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CategoriesApi } from "@/features/categories/api/categories";
import { COMPANY, COMPANY_HOTLINE_TEL } from "@/constants/company";

const FOOTER_CATEGORY_LIMIT = 6;

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-white/65 hover:text-white">{children}</Link>
    </li>
  );
}

export const Footer = () => {
  const { data } = useQuery({ queryKey: ["categories"], queryFn: CategoriesApi.getAll, staleTime: 5 * 60 * 1000 });
  const categories = (data?.result ?? []).slice(0, FOOTER_CATEGORY_LIMIT);

  return (
    <footer className="bg-asphalt text-white">
      <div className="container mx-auto px-4 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-[4fr_3fr_3fr_3fr]">
        <div>
          <p className="font-display text-3xl font-bold">AutoLux</p>
          <p className="mt-3 max-w-xs text-sm text-white/65 leading-relaxed">
            Phụ kiện ô tô chính hãng cho mọi dòng xe. Giao hàng toàn quốc, lắp đặt tận nơi.
          </p>
          <address className="mt-6 not-italic space-y-1.5 text-sm text-white/80">
            <p><a href={`tel:${COMPANY_HOTLINE_TEL}`} className="font-semibold text-white hover:underline tabular-nums">{COMPANY.hotline}</a></p>
            <p><a href={`mailto:${COMPANY.email}`} className="hover:underline">{COMPANY.email}</a></p>
            <p>{COMPANY.address}</p>
            <p className="text-white/55">{COMPANY.hours}</p>
          </address>
        </div>

        <FooterColumn title="Sản phẩm">
          {categories.map((category) => (
            <FooterLink key={category.id} to={`/products?category=${category.slug}`}>{category.name}</FooterLink>
          ))}
          <FooterLink to="/products">Tất cả sản phẩm</FooterLink>
        </FooterColumn>

        <FooterColumn title="Dịch vụ và thông tin">
          <FooterLink to="/#services">Dịch vụ lắp đặt</FooterLink>
          <FooterLink to="/blog">Blog kinh nghiệm</FooterLink>
          <FooterLink to="/#contact">Liên hệ tư vấn</FooterLink>
        </FooterColumn>

        <FooterColumn title="Tài khoản">
          <FooterLink to="/my-orders">Đơn hàng của tôi</FooterLink>
          <FooterLink to="/cart">Giỏ hàng</FooterLink>
          <FooterLink to="/auth">Đăng nhập hoặc đăng ký</FooterLink>
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <p className="container mx-auto px-4 py-5 text-sm text-white/50">
          © {new Date().getFullYear()} AutoLux. Bảo lưu mọi quyền.
        </p>
      </div>
    </footer>
  );
};
