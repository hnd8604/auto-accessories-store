import { memo, useCallback, useState, type MouseEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Car,
  ChevronDown,
  ClipboardList,
  KeyRound,
  LayoutGrid,
  LogOut,
  Menu,
  Phone,
  Settings,
  ShoppingCart,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { isAdmin } from "@/features/auth/lib/roles";
import { useCart } from "@/features/cart/hooks/useCart";
import { CategoriesApi } from "@/features/categories/api/categories";
import { ProductSearchBar } from "@/features/products/components/ProductSearchBar";
import { ChangePasswordDialog } from "@/features/auth/components/ChangePasswordDialog";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import type { UserResponse } from "@/features/users/types";
import { COMPANY, COMPANY_HOTLINE_TEL } from "@/constants/company";
import { cn } from "@/utils/cn";

const LOGO_SRC = "/logo.jpeg";

/** Primary store tabs, in the order a shopper needs them. Cart lives in the action area, not here. */
const NAV_ITEMS = [
  { to: "/products", label: "Sản phẩm" },
  { to: "/#services", label: "Dịch vụ lắp đặt" },
  { to: "/blog", label: "Blog" },
  { to: "/#contact", label: "Liên hệ" },
] as const;

function useCategories() {
  const { data } = useQuery({ queryKey: ["categories"], queryFn: CategoriesApi.getAll, staleTime: 5 * 60 * 1000 });
  return data?.result ?? [];
}

/** Hash links (/#services) scroll in place when already on the home page. */
function useHashNavigation() {
  const location = useLocation();
  return useCallback((event: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (!to.startsWith("/#") || location.pathname !== "/") return;
    event.preventDefault();
    document.getElementById(to.slice(2))?.scrollIntoView({ behavior: "smooth" });
  }, [location.pathname]);
}

function getUserInitials(user: UserResponse | null) {
  const source = user?.fullName?.trim() || user?.username || "";
  if (!source) return "U";
  const parts = source.split(/\s+/);
  return (parts.length >= 2 ? parts[0][0] + parts[parts.length - 1][0] : parts[0][0]).toUpperCase();
}

const Logo = memo(() => {
  const [imgError, setImgError] = useState(false);
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="AutoLux – Trang chủ">
      {!imgError ? (
        <img src={LOGO_SRC} alt="AutoLux" onError={() => setImgError(true)} className="h-9 w-auto max-w-[140px] object-contain" />
      ) : (
        <>
          <Car className="h-7 w-7 text-primary" />
          <span className="font-display text-2xl font-bold text-foreground">AutoLux</span>
        </>
      )}
    </Link>
  );
});
Logo.displayName = "Logo";

const CartLink = memo(() => {
  const { itemCount } = useCart();
  return (
    <Link
      to="/cart"
      className="relative inline-flex h-10 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-foreground hover:bg-accent"
      aria-label={itemCount > 0 ? `Giỏ hàng, ${itemCount} sản phẩm` : "Giỏ hàng"}
    >
      <ShoppingCart className="h-5 w-5" />
      <span className="hidden sm:inline">Giỏ hàng</span>
      {itemCount > 0 && (
        <span className="absolute -top-0.5 left-6 min-w-5 h-5 px-1 rounded-full bg-primary text-[11px] font-semibold text-primary-foreground flex items-center justify-center">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
});
CartLink.displayName = "CartLink";

function AccountMenu({ onChangePassword }: { onChangePassword: () => void }) {
  const { user, isAuthenticated } = useAuth();
  const handleLogout = useLogout();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <Link to="/auth" className="inline-flex h-10 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-foreground hover:bg-accent">
        <User className="h-5 w-5" />
        <span className="hidden sm:inline">Đăng nhập</span>
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 px-1.5 sm:px-2" aria-label="Tài khoản">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-ink text-white text-xs font-semibold">{getUserInitials(user)}</AvatarFallback>
          </Avatar>
          <span className="hidden xl:inline max-w-[120px] truncate">{user?.fullName || user?.username}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="end">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium truncate">{user?.fullName || user?.username}</p>
          {user?.email && <p className="text-xs text-muted-foreground truncate">{user.email}</p>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/my-orders")}>
          <ClipboardList className="mr-2 h-4 w-4" />Đơn hàng của tôi
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onChangePassword}>
          <KeyRound className="mr-2 h-4 w-4" />Đổi mật khẩu
        </DropdownMenuItem>
        {isAdmin(user) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate("/admin")}>
              <Settings className="mr-2 h-4 w-4" />Trang quản trị
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { void handleLogout(); }}>
          <LogOut className="mr-2 h-4 w-4" />Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CategoryMenu() {
  const categories = useCategories();
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex h-11 items-center gap-2 bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90 focus-visible:outline-offset-[-2px]">
          <LayoutGrid className="h-4 w-4" />
          Danh mục sản phẩm
          <ChevronDown className="h-4 w-4 opacity-70" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={0} className="w-72 rounded-t-none p-1">
        {categories.map((category) => (
          <DropdownMenuItem
            key={category.id}
            onSelect={() => navigate(`/products?category=${category.slug}`)}
            className="flex justify-between gap-4 py-2"
          >
            <span>{category.name}</span>
            {category.productCount !== undefined && (
              <span className="text-xs tabular-nums text-muted-foreground">{category.productCount}</span>
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/products")} className="py-2 font-medium">
          Xem tất cả sản phẩm
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const categories = useCategories();
  const onHashClick = useHashNavigation();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden -ml-2" aria-label="Mở menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] overflow-y-auto p-0">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle className="font-display text-xl">AutoLux</SheetTitle>
        </SheetHeader>
        <nav aria-label="Menu chính" className="px-2 py-3">
          {NAV_ITEMS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={(event) => { onHashClick(event, to); close(); }}
              className="block rounded-md px-3 py-2.5 text-[15px] font-medium hover:bg-accent"
            >
              {label}
            </Link>
          ))}
        </nav>
        {categories.length > 0 && (
          <div className="border-t px-2 py-3">
            <p className="px-3 pb-2 text-sm font-semibold text-muted-foreground">Danh mục sản phẩm</p>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                onClick={close}
                className="flex justify-between rounded-md px-3 py-2 text-sm hover:bg-accent"
              >
                <span>{category.name}</span>
                <span className="tabular-nums text-muted-foreground">{category.productCount}</span>
              </Link>
            ))}
          </div>
        )}
        <a href={`tel:${COMPANY_HOTLINE_TEL}`} className="mx-5 my-4 flex items-center gap-2 text-sm font-semibold">
          <Phone className="h-4 w-4 text-primary" />Hotline {COMPANY.hotline}
        </a>
      </SheetContent>
    </Sheet>
  );
}

export const Header = memo(() => {
  const { isAuthenticated } = useAuth();
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const onHashClick = useHashNavigation();

  return (
    <>
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 border-b">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center gap-3 lg:gap-6">
            <MobileMenu />
            <Logo />
            <div className="hidden md:flex flex-1 justify-center">
              <ProductSearchBar />
            </div>
            <div className="ml-auto md:ml-0 flex items-center gap-1">
              <a
                href={`tel:${COMPANY_HOTLINE_TEL}`}
                className="hidden lg:flex flex-col items-end mr-3 leading-tight"
              >
                <span className="text-xs text-muted-foreground">Hotline tư vấn</span>
                <span className="text-sm font-semibold tabular-nums">{COMPANY.hotline}</span>
              </a>
              <AccountMenu onChangePassword={() => setOpenChangePassword(true)} />
              {isAuthenticated && <NotificationBell />}
              <CartLink />
            </div>
          </div>
          <div className="md:hidden pb-3">
            <ProductSearchBar />
          </div>
        </div>

        <div className="hidden lg:block border-t">
          <div className="container mx-auto px-4 flex items-center">
            <CategoryMenu />
            <nav aria-label="Menu chính" className="flex items-center ml-2">
              {NAV_ITEMS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to.includes("#")}
                  onClick={(event) => onHashClick(event, to)}
                  className={({ isActive }) => cn(
                    "relative inline-flex h-11 items-center px-4 text-sm font-medium text-foreground/80 hover:text-foreground",
                    "after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:bg-primary after:scale-x-0 after:transition-transform hover:after:scale-x-100",
                    isActive && !to.includes("#") && "text-foreground after:scale-x-100",
                  )}
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <p className="ml-auto text-sm text-muted-foreground">{COMPANY.hours}</p>
          </div>
        </div>
      </header>

      <ChangePasswordDialog open={openChangePassword} onOpenChange={setOpenChangePassword} />
    </>
  );
});

Header.displayName = "Header";
