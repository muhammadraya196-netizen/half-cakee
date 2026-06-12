import { prisma } from "@/lib/prisma";
import { getStockStatus } from "@/lib/stock";
import {
  deleteMockProduct,
  getMockProductDetail,
  updateMockProduct
} from "@/server/products/product-catalog";
import type { ProductDetail, ProductMutationResult, UpdateProductPayload } from "@/types/product";

type ProductWithRelations = {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  imageUrl: string;
  price: unknown;
  cost: unknown;
  active: boolean;
  categoryId: string;
  category: { name: string };
  inventory: Array<{
    outletId: string;
    stock: number;
    lowStockAt: number;
    outlet: { name: string };
  }>;
};

function mapToDetail(product: ProductWithRelations, description = ""): ProductDetail {
  const stock = product.inventory.reduce((sum, row) => sum + row.stock, 0);
  const lowStockAt = product.inventory.length > 0
    ? Math.min(...product.inventory.map((row) => row.lowStockAt))
    : 10;
  const now = new Date().toISOString();

  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    barcode: product.barcode,
    category: product.category.name,
    categoryId: product.categoryId,
    image: product.imageUrl,
    price: Number(product.price),
    cost: Number(product.cost),
    stock,
    lowStockAt,
    active: product.active,
    stockStatus: getStockStatus(stock, lowStockAt),
    description: description || `Premium ${product.category.name.toLowerCase()} product from Ray Cake catalog.`,
    outletStock: product.inventory.map((row) => ({
      outletId: row.outletId,
      outletName: row.outlet.name,
      stock: row.stock,
      lowStockAt: row.lowStockAt
    })),
    createdAt: now,
    updatedAt: now
  };
}

export async function getProductDetail(id: string): Promise<ProductDetail | null> {
  if (id.startsWith("mock-")) {
    return getMockProductDetail(id);
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        inventory: { include: { outlet: true } }
      }
    });

    if (!product) return getMockProductDetail(`mock-${id}`) ?? null;
    return mapToDetail(product as ProductWithRelations);
  } catch {
    return getMockProductDetail(id);
  }
}

export async function updateProduct(id: string, payload: UpdateProductPayload): Promise<ProductMutationResult> {
  if (id.startsWith("mock-")) {
    const updated = updateMockProduct(id, payload);
    if (!updated) return { success: false, message: "Product not found." };
    return { success: true, message: "Product updated successfully.", product: updated };
  }

  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { inventory: true }
    });

    if (!existing) {
      const mockUpdated = updateMockProduct(`mock-${payload.sku}`, payload);
      if (mockUpdated) return { success: true, message: "Product updated (demo mode).", product: mockUpdated };
      return { success: false, message: "Product not found." };
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: payload.name,
        sku: payload.sku,
        barcode: payload.barcode,
        price: payload.price,
        imageUrl: payload.imageUrl,
        categoryId: payload.categoryId,
        active: payload.active ?? existing.active
      },
      include: {
        category: true,
        inventory: { include: { outlet: true } }
      }
    });

    if (existing.inventory.length > 0) {
      await prisma.inventory.update({
        where: { id: existing.inventory[0].id },
        data: { stock: payload.stock }
      });
      product.inventory[0].stock = payload.stock;
    }

    const detail = mapToDetail(product as ProductWithRelations, payload.description);
    detail.updatedAt = new Date().toISOString();

    return { success: true, message: "Product updated successfully.", product: detail };
  } catch (error) {
    console.warn("[updateProduct] Falling back to mock:", error);
    const updated = updateMockProduct(id.startsWith("mock-") ? id : `mock-${payload.sku}`, payload);
    if (!updated) return { success: false, message: "Failed to update product." };
    return { success: true, message: "Product updated (demo mode).", product: updated };
  }
}

export async function deleteProduct(id: string): Promise<ProductMutationResult> {
  if (id.startsWith("mock-")) {
    const ok = deleteMockProduct(id);
    return ok
      ? { success: true, message: "Product deleted successfully." }
      : { success: false, message: "Product not found." };
  }

  try {
    const txCount = await prisma.transactionItem.count({ where: { productId: id } });

    if (txCount > 0) {
      await prisma.product.update({ where: { id }, data: { active: false } });
      return { success: true, message: "Product deactivated (has transaction history).", softDeleted: true };
    }

    await prisma.$transaction([
      prisma.inventory.deleteMany({ where: { productId: id } }),
      prisma.bundleItem.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } })
    ]);

    return { success: true, message: "Product deleted successfully." };
  } catch (error) {
    console.warn("[deleteProduct] Falling back to mock:", error);
    const ok = deleteMockProduct(id);
    return ok
      ? { success: true, message: "Product deleted (demo mode)." }
      : { success: false, message: "Failed to delete product." };
  }
}
