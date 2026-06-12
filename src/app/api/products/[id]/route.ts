import { NextResponse, type NextRequest } from "next/server";
import { productEditSchema } from "@/lib/validations/product";
import { deleteProduct, getProductDetail, updateProduct } from "@/server/products/product-mutations";

export const dynamic = "force-dynamic";

type RouteContext = { params: { id: string } };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const product = await getProductDetail(params.id);
    if (!product) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error) {
    console.error("[GET /api/products/:id]", error);
    return NextResponse.json({ message: "Failed to fetch product." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    const body = await request.json();
    const parsed = productEditSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const result = await updateProduct(params.id, parsed.data);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    console.error("[PUT /api/products/:id]", error);
    return NextResponse.json({ message: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const result = await deleteProduct(params.id);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    console.error("[DELETE /api/products/:id]", error);
    return NextResponse.json({ message: "Failed to delete product." }, { status: 500 });
  }
}
