import { Headset, ShieldCheck, Truck, Wrench } from "lucide-react";
import { COMPANY, COMPANY_HOTLINE_TEL } from "@/constants/company";

const PROMISES = [
  { icon: ShieldCheck, title: "Hàng chính hãng", detail: "Bảo hành theo hãng" },
  { icon: Truck, title: "Giao hàng toàn quốc", detail: "Đóng gói kỹ, kiểm tra khi nhận" },
  { icon: Wrench, title: "Lắp đặt tận nơi", detail: "Kỹ thuật viên đi dây gọn gàng" },
] as const;

/** The store's service commitments, shown once directly under the banner. */
export function StorePromises() {
  return (
    <section aria-label="Cam kết của AutoLux" className="border-b bg-background">
      <ul className="container mx-auto px-4 grid grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex items-center gap-3 py-3.5 sm:py-5 lg:border-r lg:pl-6 first:lg:pl-0">
            <Icon className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.75} />
            <div className="leading-tight">
              <p className="text-sm font-semibold">{title}</p>
              <p className="hidden sm:block text-sm text-muted-foreground">{detail}</p>
            </div>
          </li>
        ))}
        <li className="flex items-center gap-3 py-3.5 sm:py-5 lg:pl-6">
          <Headset className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.75} />
          <div className="leading-tight">
            <p className="text-sm font-semibold"><span className="sm:hidden">Hotline</span><span className="hidden sm:inline">Tư vấn chọn phụ kiện</span></p>
            <a href={`tel:${COMPANY_HOTLINE_TEL}`} className="block text-sm text-muted-foreground hover:text-foreground tabular-nums">
              {COMPANY.hotline}
            </a>
          </div>
        </li>
      </ul>
    </section>
  );
}
