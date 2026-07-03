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

export async function GET(req: Request) {
  try {
    const user = await getUserFromRequest(req)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const orders = await db.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    const result: PublicOrder[] = orders.map((o) => ({
      id: o.id,
      userId: o.userId,
      items: JSON.parse(o.items) as OrderItem[],
      total: o.total,
      address: o.address,
      phone: o.phone,
      customerName: o.customerName,
      status: o.status,
      createdAt: o.createdAt,
    }))

    return NextResponse.json(result)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
