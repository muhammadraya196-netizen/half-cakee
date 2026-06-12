import { NextResponse } from "next/server";
import { getCategories } from "@/server/products/product-service";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json(categories);
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return NextResponse.json({ message: "Failed to fetch categories." }, { status: 500 });
  }
}
