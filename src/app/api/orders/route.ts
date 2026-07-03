import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserFromRequest } from '@/lib/auth'

export const dynamic = 'force-dynamic'

type OrderItem = {
  productId: string
  name: string
  price: number
  quantity: number
}

type PublicOrder = {
  id: string
  userId: string
  items: OrderItem[]
  total: number
  address: string
  phone: string
  customerName: string
  status: string
  createdAt: Date
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { items, address, phone, customerName } = body ?? {}

    if (
      !items ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !address ||
      !phone ||
      !customerName
    ) {
      return NextResponse.json(
        {
          error:
            'Missing required fields: items, address, phone, customerName',
        },
        { status: 400 },
      )
    }

    // Compute total
    let total = 0
    for (const item of items) {
      total += Number(item.price) * Number(item.quantity)
    }

    const order = await db.order.create({
      data: {
        userId: user.id,
        items: JSON.stringify(items),
        total,
        address,
        phone,
        customerName,
        status: 'Processing',
      },
    })

    const response: PublicOrder = {
      id: order.id,
      userId: order.userId,
      items: JSON.parse(order.items) as OrderItem[],
      total: order.total,
      address: order.address,
      phone: order.phone,
      customerName: order.customerName,
      status: order.status,
      createdAt: order.createdAt,
    }

    return NextResponse.json(response, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
