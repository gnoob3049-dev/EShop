import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

type PublicProduct = {
  id: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  imageUrl: string
  createdAt: Date
}

function toPublic(p: {
  id: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  imageUrl: string
  createdAt: Date
}): PublicProduct {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    stock: p.stock,
    imageUrl: p.imageUrl,
    createdAt: p.createdAt,
  }
}

export async function GET() {
  try {
    const products = await db.product.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(products.map(toPublic))
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { user, error } = await requireAdmin(req)
    if (error) return error
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { name, description, price, category, stock, imageUrl } = body ?? {}

    if (
      !name ||
      !description ||
      price == null ||
      !category ||
      stock == null ||
      !imageUrl
    ) {
      return NextResponse.json(
        {
          error:
            'Missing required fields: name, description, price, category, stock, imageUrl',
        },
        { status: 400 },
      )
    }

    const product = await db.product.create({
      data: {
        name,
        description,
        price: Number(price),
        category,
        stock: Number(stock),
        imageUrl,
      },
    })

    return NextResponse.json(toPublic(product), { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
