import type { FormEvent } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { COMPANY, COMPANY_HOTLINE_TEL } from "@/constants/company";

const CONTACT_ROWS = [
  { icon: Phone, label: "Hotline", value: COMPANY.hotline, href: `tel:${COMPANY_HOTLINE_TEL}` },
  { icon: Mail, label: "Email", value: COMPANY.email, href: `mailto:${COMPANY.email}` },
  { icon: MapPin, label: "Cửa hàng", value: COMPANY.address },
  { icon: Clock, label: "Giờ mở cửa", value: COMPANY.hours },
];

/**
 * There is no backend endpoint for consultation requests yet, so the form
 * opens the visitor's mail app with the request filled in.
 */
function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const field = (name: string) => String(data.get(name) ?? "").trim();
  const lines = [`Họ tên: ${field("name")}`, `Số điện thoại: ${field("phone")}`];
  if (field("car")) lines.push(`Dòng xe: ${field("car")}`);
  lines.push("", field("message"));
  const body = lines.join("\n");
  window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent("Yêu cầu tư vấn phụ kiện")}&body=${encodeURIComponent(body)}`;
}

export const Contact = () => {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-28 bg-concrete py-14 md:py-20">
      <div className="container mx-auto px-4 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>
          <SectionHeading
            id="contact-title"
            title="Cần tư vấn phụ kiện?"
            description="Cho chúng tôi biết dòng xe và nhu cầu, kỹ thuật viên sẽ gợi ý sản phẩm phù hợp và báo giá lắp đặt."
          />
          <dl className="divide-y border-y">
            {CONTACT_ROWS.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-4 py-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} />
                <div>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-medium">
                    {href ? <a href={href} className="hover:underline underline-offset-4">{value}</a> : value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border bg-card p-6 md:p-8 space-y-5 self-start">
          <h3 className="font-display text-2xl font-semibold">Gửi yêu cầu tư vấn</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Họ và tên</Label>
              <Input id="contact-name" name="name" autoComplete="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-phone">Số điện thoại</Label>
              <Input id="contact-phone" name="phone" type="tel" autoComplete="tel" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-car">Dòng xe</Label>
            <Input id="contact-car" name="car" placeholder="Ví dụ: Mazda CX-5 2022" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-message">Bạn cần tư vấn gì?</Label>
            <Textarea id="contact-message" name="message" rows={4} placeholder="Ví dụ: muốn lắp camera hành trình trước sau, đi dây âm trần" />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="lg">Gửi yêu cầu</Button>
            <p className="text-sm text-muted-foreground">
              Hoặc gọi <a href={`tel:${COMPANY_HOTLINE_TEL}`} className="font-medium text-foreground hover:underline">{COMPANY.hotline}</a>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};
