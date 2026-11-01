import { z } from "zod"

const itemSchema = z.object({ productId: z.string().min(1).max(128), quantity: z.number().int().min(1).max(999), price: z.number().finite().nonnegative() })
export const checkoutAddressSchema = z.object({
  firstName: z.string().trim().min(1).max(100), lastName: z.string().trim().min(1).max(100),
  company: z.string().max(200).optional(), street3: z.string().max(300).optional(), email: z.string().email().max(254).optional(), isResidential: z.boolean().optional(),
  street1: z.string().trim().min(1).max(300), street2: z.string().max(300).optional(),
  city: z.string().trim().min(1).max(100), state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(30), country: z.string().trim().min(2).max(100), phone: z.string().max(40).optional(),
})
export type TrustedCartItem = { productId: string; quantity: number; price: number; name: string; image: string; productType: "SINGLE" | "BOX" | "OTHER" }
export type CheckoutProduct = { id: string; price: unknown; name: string; published: boolean; productType: "SINGLE" | "BOX" | "OTHER"; images: { url: string }[] }

export function validateCart(raw: unknown): { productId: string; quantity: number; price: number }[] {
  const parsed = z.array(itemSchema).min(1).max(100).parse(raw)
  const ids = new Set<string>()
  for (const item of parsed) {
    if (ids.has(item.productId)) throw new Error("Please refresh your cart before ordering.")
    ids.add(item.productId)
  }
  return parsed
}

export function priceCart(raw: unknown, products: CheckoutProduct[]): TrustedCartItem[] {
  return validateCart(raw).map(item => {
    const product = products.find(value => value.id === item.productId)
    if (!product?.published) throw new Error("A product is no longer available. Please refresh your cart.")
    const price = Number(product.price)
    if (!Number.isFinite(price) || price < 0 || !Number.isSafeInteger(Math.round(price * 100) * item.quantity)) throw new Error("Invalid product price.")
    if (Math.round(item.price * 100) !== Math.round(price * 100)) throw new Error("Prices have changed. Please refresh your cart and review the total.")
    return { productId: product.id, quantity: item.quantity, price, name: product.name, productType: product.productType, image: product.images[0]?.url ?? "" }
  })
}
