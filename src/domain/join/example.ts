import type { Customer, Order, Tables } from "./model";
import type { Order102Owner } from "./scenario";

const CUSTOMERS: readonly Customer[] = [
  { id: 1, name: "Ana" },
  { id: 2, name: "Luis" },
  { id: 3, name: "Sofía" },
];

/**
 * The example tables: Ana has two orders, Luis none, Sofía one, and order 104 has no customer. `order102To` moves
 * order 102 to another customer for the experiment.
 */
export function createExample(order102To: Order102Owner): Tables {
  const orders: readonly Order[] = [
    { id: 101, customerId: 1 },
    { id: 102, customerId: order102To },
    { id: 103, customerId: 3 },
    { id: 104, customerId: null },
  ];
  return { customers: CUSTOMERS, orders };
}
