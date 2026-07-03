import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const SEED_PRODUCTS = [
  {
    name: 'Wireless Headphones',
    description:
      'Premium over-ear headphones with active noise cancellation and a 30-hour battery life for all-day listening.',
    price: 149.99,
    category: 'Electronics',
    stock: 25,
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
  },
  {
    name: 'Smartwatch Pro',
    description:
      'Fitness tracking, heart-rate monitor, and notifications on a vibrant AMOLED display. Water-resistant up to 50m.',
    price: 199.99,
    category: 'Electronics',
    stock: 18,
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
  },
  {
    name: 'Running Sneakers',
    description:
      'Lightweight, breathable sneakers designed for everyday running and casual wear with responsive cushioning.',
    price: 89.99,
    category: 'Clothing',
    stock: 40,
    imageUrl:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
  },
  {
    name: 'Travel Backpack',
    description:
      'Durable water-resistant backpack with a USB charging port and a padded laptop compartment for the modern commuter.',
    price: 59.99,
    category: 'Clothing',
    stock: 32,
    imageUrl:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
  },
  {
    name: 'Premium Coffee Beans',
    description:
      'Single-origin Arabica beans roasted in small batches for a smooth, balanced flavor with notes of cocoa and citrus.',
    price: 24.99,
    category: 'Food',
    stock: 50,
    imageUrl:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
  },
  {
    name: 'Mirrorless Camera',
    description:
      'Compact 4K mirrorless camera with an interchangeable lens system and built-in Wi-Fi for instant sharing.',
    price: 299.99,
    category: 'Electronics',
    stock: 8,
    imageUrl:
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=80',
  },
  {
    name: 'Designer Sunglasses',
    description:
      'UV-400 polarized sunglasses with a timeless aviator frame and lightweight metal construction.',
    price: 79.99,
    category: 'Clothing',
    stock: 22,
    imageUrl:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80',
  },
  {
    name: 'Classic Leather Watch',
    description:
      'Minimalist analog watch with a genuine leather strap and stainless steel case. Splash-resistant.',
    price: 129.99,
    category: 'Electronics',
    stock: 15,
    imageUrl:
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80',
  },
  {
    name: 'Mechanical Keyboard',
    description:
      'RGB backlit mechanical keyboard with hot-swappable switches, an aluminum frame, and tactile feedback.',
    price: 119.99,
    category: 'Electronics',
    stock: 20,
    imageUrl:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
  },
  {
    name: 'Indoor Potted Plant',
    description:
      'Low-maintenance potted plant that brings life and freshness to any room. Comes with a ceramic planter.',
    price: 19.99,
    category: 'Home',
    stock: 35,
    imageUrl:
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80',
  },
]

export async function POST() {
  try {
    const adminEmail = 'admin@shopeasy.com'
    const adminPassword = 'admin123'

    // Seed admin user (idempotent)
    const existingAdmin = await db.user.findUnique({
      where: { email: adminEmail },
    })
    if (!existingAdmin) {
      const hashed = await hashPassword(adminPassword)
      await db.user.create({
        data: {
          name: 'Station Master',
          email: adminEmail,
          password: hashed,
          role: 'admin',
        },
      })
    }

    // Seed products (idempotent — only when none exist)
    const productCount = await db.product.count()
    if (productCount === 0) {
      await db.product.createMany({ data: SEED_PRODUCTS })
    }

    const users = await db.user.count()
    const products = await db.product.count()

    return NextResponse.json(
      {
        message: 'Seed complete',
        admin: { email: adminEmail, password: adminPassword },
        counts: { products, users },
      },
      { status: 200 },
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
