import { OrderStatus } from "@/types/order-status.enum"
import { Role } from "@/types/Role"

const transitions: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.NEW]: [
    OrderStatus.PENDING,
    OrderStatus.CALLBACK,
    OrderStatus.REJECTED,
    OrderStatus.ARCHIVED,
  ],
  [OrderStatus.PENDING]: [
    OrderStatus.READY_FOR_DELIVERY,
    OrderStatus.DELIVERING,
    OrderStatus.CALLBACK,
    OrderStatus.REJECTED,
    OrderStatus.ARCHIVED,
  ],
  [OrderStatus.READY_FOR_DELIVERY]: [
    OrderStatus.DELIVERING,
    OrderStatus.PENDING,
    OrderStatus.REJECTED,
    OrderStatus.ARCHIVED,
  ],
  [OrderStatus.DELIVERING]: [OrderStatus.DELIVERED, OrderStatus.REJECTED],
  [OrderStatus.DELIVERED]: [OrderStatus.RETURNED],
  [OrderStatus.RETURNED]: [],
  [OrderStatus.REJECTED]: [],
  [OrderStatus.HOLD]: [OrderStatus.PENDING, OrderStatus.ARCHIVED],
  [OrderStatus.ARCHIVED]: [],
  [OrderStatus.CALLBACK]: [
    OrderStatus.PENDING,
    OrderStatus.REJECTED,
    OrderStatus.ARCHIVED,
  ],
}

const rolePermissions: Record<
  Role,
  Partial<Record<OrderStatus, OrderStatus[]>>
> = {
  [Role.ADMIN]: transitions,
  [Role.OPERATOR]: {
    [OrderStatus.NEW]: transitions[OrderStatus.NEW],
    [OrderStatus.PENDING]: transitions[OrderStatus.PENDING],
    [OrderStatus.READY_FOR_DELIVERY]: transitions[OrderStatus.READY_FOR_DELIVERY],
    [OrderStatus.DELIVERING]: transitions[OrderStatus.DELIVERING],
    [OrderStatus.CALLBACK]: transitions[OrderStatus.CALLBACK],
    [OrderStatus.REJECTED]: transitions[OrderStatus.REJECTED],
    [OrderStatus.ARCHIVED]: transitions[OrderStatus.ARCHIVED],
  },
  [Role.DELIVERY]: {
    [OrderStatus.DELIVERING]: [OrderStatus.DELIVERED, OrderStatus.REJECTED],
  },
  [Role.SELLER]: {},
  [Role.CLIENT]: {},
}

export class OrderPolicy {
  static canChangeStatus(userRole: Role, from: OrderStatus, to: OrderStatus): boolean {
    const allowed = rolePermissions[userRole]?.[from] || []
    return allowed.includes(to)
  }
}


