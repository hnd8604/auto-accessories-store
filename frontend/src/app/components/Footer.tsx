import { Link } from "react-router-dom";
import { Car, Phone, Mail, MapPin, Facebook, Instagram, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMPANY } from "@/constants/company";

export const Footer = () => {
  return (
    <footer className="bg-deep-black text-primary-foreground border-t border-border/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Car className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold bg-gradient-accent bg-clip-text text-transparent">
                AutoLux
              </span>
            </div>
            <p className="text-primary-foreground/80">
              Phụ kiện ô tô chính hãng cho mọi dòng xe.
              Giao hàng toàn quốc, hỗ trợ lắp đặt tận nơi.
            </p>
            <div className="flex gap-4">
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary/20 hover:text-primary">
                <Facebook className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary/20 hover:text-primary">
                <Instagram className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary/20 hover:text-primary">
                <Youtube className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary-foreground">Liên Kết Nhanh</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-primary-foreground/80 hover:text-primary transition-colors">Trang Chủ</Link></li>
              <li><Link to="/#services" className="text-primary-foreground/80 hover:text-primary transition-colors">Dịch Vụ</Link></li>
              <li><Link to="/blog" className="text-primary-foreground/80 hover:text-primary transition-colors">Blog</Link></li>
              <li><Link to="/#contact" className="text-primary-foreground/80 hover:text-primary transition-colors">Liên Hệ</Link></li>
            </ul>
          </div>

          {/* Shopping */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary-foreground">Mua Sắm</h3>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-primary-foreground/80 hover:text-primary transition-colors">Tất Cả Sản Phẩm</Link></li>
              <li><Link to="/cart" className="text-primary-foreground/80 hover:text-primary transition-colors">Giỏ Hàng</Link></li>
              <li><Link to="/my-orders" className="text-primary-foreground/80 hover:text-primary transition-colors">Đơn Hàng Của Tôi</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary-foreground">Liên Hệ</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-primary-foreground/80">{COMPANY.hotline}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary" />
                <span className="text-primary-foreground/80">{COMPANY.email}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary mt-1" />
                <span className="text-primary-foreground/80">{COMPANY.address}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border/30 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-primary-foreground/70 text-sm">
              © {new Date().getFullYear()} AutoLux. Tất cả quyền được bảo lưu.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="text-primary-foreground/80 hover:text-primary transition-colors">
                Chính Sách Bảo Mật
              </a>
              <a href="#" className="text-primary-foreground/80 hover:text-primary transition-colors">
                Điều Khoản Sử Dụng
              </a>
              <a href="#" className="text-primary-foreground/80 hover:text-primary transition-colors">
                Chính Sách Bảo Hành
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};