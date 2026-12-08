import {
  Boxes,
  FolderTree,
  GalleryHorizontal,
  MessageCircle,
  Newspaper,
  Package,
  ShoppingCart,
  Tags,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** Sidebar groups, ordered by how often a shop admin needs them: daily sales work first, setup last. */
export const adminSectionGroups = [
  {
    label: "Bán hàng",
    sections: [
      { id: "orders", label: "Đơn hàng", icon: ShoppingCart },
      { id: "inbox", label: "Tin nhắn", icon: MessageCircle },
    ],
  },
  {
    label: "Hàng hóa",
    sections: [
      { id: "products", label: "Sản phẩm", icon: Package },
      { id: "categories", label: "Danh mục sản phẩm", icon: Boxes },
      { id: "brands", label: "Thương hiệu", icon: Tags },
    ],
  },
  {
    label: "Nội dung",
    sections: [
      { id: "banners", label: "Banner trang chủ", icon: GalleryHorizontal },
      { id: "services", label: "Dịch vụ", icon: Wrench },
      { id: "posts", label: "Bài viết", icon: Newspaper },
      { id: "post-categories", label: "Chủ đề bài viết", icon: FolderTree },
    ],
  },
  {
    label: "Hệ thống",
    sections: [{ id: "users", label: "Người dùng", icon: Users }],
  },
] as const satisfies ReadonlyArray<{
  label: string;
  sections: ReadonlyArray<{ id: string; label: string; icon: LucideIcon }>;
}>;

type AdminSectionEntry = (typeof adminSectionGroups)[number]["sections"][number];

export const adminSections: ReadonlyArray<AdminSectionEntry> = adminSectionGroups.flatMap(
  (group): ReadonlyArray<AdminSectionEntry> => group.sections,
);

export type AdminSection = AdminSectionEntry["id"];

export function isAdminSection(value: string): value is AdminSection {
  return adminSections.some((section) => section.id === value);
}
