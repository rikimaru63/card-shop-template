import assert from "node:assert/strict"
import { checkoutAddressSchema, priceCart, validateCart } from "../src/lib/checkout-security"
const item = { productId: "existing-product", quantity: 2, price: 1200 }
const product = { id: item.productId, price: 1200, name: "Actual database name", published: true, productType: "SINGLE" as const, images: [{ url: "/database-image.png" }], kind: "DIGITAL" as const }
assert.deepEqual(validateCart([item]), [item])
const priced = priceCart([{ ...item, name: "forged", productType: "OTHER", kind: "PHYSICAL" }], [product])[0]
assert.equal(priced.price * priced.quantity, 2400)
assert.equal(priced.name, product.name)
assert.equal(priced.productType, product.productType)
for (const quantity of [-1, 0, 0.5, 1000, NaN, Infinity]) assert.throws(() => validateCart([{ ...item, quantity }]))
assert.throws(() => validateCart([item, item]))
assert.throws(() => priceCart([{ ...item, price: 1 }], [product]))
assert.throws(() => priceCart([item], []))
assert.throws(() => priceCart([item], [{ ...product, published: false }]))
const address = { firstName: "Test", lastName: "Buyer", street1: "Isolated test address", city: "Tokyo", state: "Tokyo", postalCode: "100-0001", country: "JP", company: "Test", street3: "Third address line", isResidential: true }
assert.equal(checkoutAddressSchema.parse(address).street3, address.street3)
assert.throws(() => checkoutAddressSchema.parse({ ...address, firstName: "" }))

console.log(JSON.stringify({ checkoutSecurityChecks: 16, ok: true }))
