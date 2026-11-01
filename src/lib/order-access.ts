import { getServerSession } from "next-auth"
import type { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"


export async function ownedOrderWhere(orderNumber: string): Promise<Prisma.OrderWhereInput | null> {
  if (typeof orderNumber !== "string" || orderNumber.length > 128) return null
  const session = await getServerSession(authOptions)
  if (session?.user?.email) {
    return { orderNumber, OR: session.user.id ? [{ userId: session.user.id }, { userId: null, email: session.user.email }] : [{ email: session.user.email }] }
  }
  
  return null
}
