import { PrismaClient, RoleName } from "@prisma/client";
import bcrypt from "bcryptjs";
import { productCatalogSeed } from "@/server/products/product-catalog";

const prisma = new PrismaClient();

async function main() {
  const ownerRole = await prisma.role.upsert({
    where: { name: RoleName.OWNER },
    update: {},
    create: { name: RoleName.OWNER }
  });

  const outlet = await prisma.outlet.upsert({
    where: { id: "out_ray_sudirman" },
    update: {},
    create: {
      id: "out_ray_sudirman",
      name: "Ray Cake Sudirman",
      city: "Jakarta",
      address: "Jl. Jenderal Sudirman No. 18, Jakarta"
    }
  });

  const kemangOutlet = await prisma.outlet.upsert({
    where: { id: "out_ray_kemang" },
    update: {},
    create: {
      id: "out_ray_kemang",
      name: "Ray Cake Kemang",
      city: "Jakarta",
      address: "Jl. Kemang Raya No. 12, Jakarta"
    }
  });

  const bandungOutlet = await prisma.outlet.upsert({
    where: { id: "out_ray_bandung" },
    update: {},
    create: {
      id: "out_ray_bandung",
      name: "Ray Cake Bandung",
      city: "Bandung",
      address: "Jl. Dago No. 45, Bandung"
    }
  });

  const extraOutlets = [kemangOutlet, bandungOutlet];

  await prisma.user.upsert({
    where: { email: "owner@raycake.test" },
    update: {},
    create: {
      name: "Ray Cake Owner",
      email: "owner@raycake.test",
      passwordHash: await bcrypt.hash("RayCake2026!", 10),
      roleId: ownerRole.id,
      outletId: outlet.id
    }
  });

  const categoryMap = new Map<string, string>();

  for (const categoryName of new Set(productCatalogSeed.map((item) => item.category))) {
    const category = await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: { name: categoryName }
    });
    categoryMap.set(categoryName, category.id);
  }

  for (const item of productCatalogSeed) {
    const categoryId = categoryMap.get(item.category);
    if (!categoryId) continue;

    const product = await prisma.product.upsert({
      where: { sku: item.sku },
      update: {
        name: item.name,
        barcode: item.barcode,
        imageUrl: item.imageUrl,
        price: item.price,
        cost: item.cost,
        active: item.active ?? true,
        categoryId
      },
      create: {
        name: item.name,
        sku: item.sku,
        barcode: item.barcode,
        imageUrl: item.imageUrl,
        price: item.price,
        cost: item.cost,
        active: item.active ?? true,
        categoryId
      }
    });

    await prisma.inventory.upsert({
      where: { productId_outletId: { productId: product.id, outletId: outlet.id } },
      update: { stock: item.stock, lowStockAt: item.lowStockAt },
      create: {
        productId: product.id,
        outletId: outlet.id,
        stock: item.stock,
        lowStockAt: item.lowStockAt
      }
    });

    for (const [index, extraOutlet] of extraOutlets.entries()) {
      const outletStock = Math.max(0, Math.floor(item.stock * (0.4 - index * 0.1)));
      await prisma.inventory.upsert({
        where: { productId_outletId: { productId: product.id, outletId: extraOutlet.id } },
        update: { stock: outletStock, lowStockAt: item.lowStockAt },
        create: {
          productId: product.id,
          outletId: extraOutlet.id,
          stock: outletStock,
          lowStockAt: item.lowStockAt
        }
      });
    }
  }

  await prisma.setting.upsert({
    where: { key: "tax.rate" },
    update: { value: 0.11 },
    create: { key: "tax.rate", value: 0.11 }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
