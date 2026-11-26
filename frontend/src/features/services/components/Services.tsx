import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServicesApi } from "@/features/services/api/services";

export const Services = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: () => ServicesApi.getAll(),
    staleTime: 1000 * 60 * 5,
  });

  const services = data?.result || [];

  if (!isLoading && services.length === 0) return null;

  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-28 bg-asphalt text-white py-14 md:py-20">
      <div className="container mx-auto px-4">
        <SectionHeading
          id="services-title"
          title={<span className="text-white">Dịch vụ lắp đặt và chăm sóc xe</span>}
          description={
            <span className="text-white/70">
              Mua phụ kiện xong, kỹ thuật viên lắp tại cửa hàng hoặc tận nơi. Đi dây gọn, giữ nguyên hệ thống điện zin.
            </span>
          }
          action={
            <Link to="/#contact" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold hover:bg-primary/90">
              Đặt lịch lắp đặt
            </Link>
          }
        />

        <ul className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="border-t border-white/15 py-6 space-y-3">
                  <Skeleton className="h-6 w-2/3 bg-white/10" />
                  <Skeleton className="h-4 w-full bg-white/10" />
                </li>
              ))
            : services.map((service) => (
                <li key={service.id} className="border-t border-white/15">
                  <Link to={`/services/${service.slug}`} className="group flex gap-4 py-6">
                    {service.primaryImageUrl && (
                      <img
                        src={service.primaryImageUrl}
                        alt=""
                        loading="lazy"
                        className="h-20 w-20 shrink-0 rounded-md object-cover bg-white/5"
                      />
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-semibold leading-tight group-hover:underline underline-offset-4 decoration-primary decoration-2">
                        {service.name}
                      </h3>
                      {service.shortDescription && (
                        <p className="mt-1.5 text-sm text-white/65 leading-relaxed line-clamp-2">{service.shortDescription}</p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
};
