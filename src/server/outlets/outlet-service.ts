import { prisma } from "@/lib/prisma";
import type { OutletOption } from "@/types/product";

const MOCK_OUTLETS: OutletOption[] = [
  { id: "out_ray_sudirman", name: "Ray Cake Sudirman", city: "Jakarta" },
  { id: "out_ray_kemang", name: "Ray Cake Kemang", city: "Jakarta" },
  { id: "out_ray_bandung", name: "Ray Cake Bandung", city: "Bandung" }
];

export async function getOutlets(): Promise<OutletOption[]> {
  try {
    const outlets = await prisma.outlet.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, city: true }
    });
    return outlets.length > 0 ? outlets : MOCK_OUTLETS;
  } catch {
    return MOCK_OUTLETS;
  }
}
