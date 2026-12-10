import { Dispatch, ReactNode, SetStateAction } from "react";
import { User } from "../auth/types/user.types";

/**
 * Types for the breezo PHP API (libraries_php/breezo), base `REACT_APP_BREEZO_API`.
 * Row shapes come from the `select` lists in breezoconfig.php. DECIMAL columns (prices, totals, rates)
 * may arrive as strings, so they are typed `number | string` and callers go through `Number()`.
 */

type Decimal = number | string;

/** `GET api.php/user/{id}/cart` row (a cart with its item count and total); `POST api.php/cart` returns the bare row. */
export type Cart = {
  id: number;
  count?: number;
  total?: Decimal | null;
  user_id?: number;
};

/** `GET api.php/cart/{id}/items` row (cart item joined with its booking and event). */
export type CartItem = {
  id: number;
  currency: string;
  price: Decimal;
  item_type_id: number;
  title: string | null;
  parent_id: number | null;
  item_id: number;
  item_description: string | null;
  booking_id: number | null;
  supplier_id: number;
  commission_rate: Decimal;
  quantity: number;
  /** Booking status. */
  status: string | null;
  /** Event start time, when the item is a booking. */
  start_time: string | null;
};

/** `POST api.php/cart_item` body. The server resolves the cart from the token and defaults the rest. */
export type AddCartItemRequest = {
  cart_id?: number;
  item_type_id: number;
  /** Defaults to 0 on the server when omitted (class bookings omit it). */
  item_id?: number;
  parent_id?: number | null;
  title?: string;
  item_description?: string;
  supplier_id?: number;
  currency?: string;
  /** The server casts it to a float, so callers may send a string or a number. */
  price: Decimal;
  quantity: number;
  commission_rate?: Decimal;
  booking_id?: number | null;
};

/** `GET api.php/user/{id}/orders` and `POST api.php/placeorder` row (`breezo_order`). */
export type Order = {
  id: number;
  user_id: number;
  /** "pending", "paid" or "cancelled". */
  status: string;
  total_price: Decimal;
  order_details: string;
  order_month: string | null;
  created: string;
  modified: string;
};

/** `GET api.php/order/{id}/items` row (`breezo_order_item`). */
export type OrderItem = {
  id: number;
  order_id: number;
  item_type_id: number;
  parent_id: number | null;
  item_id: number;
  title: string | null;
  item_description: string | null;
  supplier_id: number;
  currency: string;
  price: Decimal;
  quantity: number;
  commission_rate: Decimal;
  booking_id: number | null;
  created: string;
  modified: string;
};

/** `GET api.php/user/{id}/invoices` row (`breezo_invoice`). */
export type Invoice = {
  id: number;
  order_id: number;
  user_id: number;
  file_path: string;
  created: string;
};

/** `GET api.php/supplier/{id}/payments` row (`breezo_supplier_payment`). */
export type SupplierPayment = {
  id: number;
  order_item_id: number;
  supplier_id: number;
  amount: Decimal;
  status: string;
  proof_of_payment: string | null;
  created: string;
};

/** `GET api.php/supplier/{id}/commission` row (`breezo_supplier_commission`). */
export type SupplierCommission = {
  id: number;
  supplier_id: number;
  item_type_id: number;
  commission_rate: Decimal;
};

/** `GET api.php/supplier/{id}/items` row: the cart items sold by a supplier (`breezo_cart_item`). */
export type SupplierItem = {
  id: number;
  cart_id: number;
  item_type_id: number;
  parent_id: number | null;
  item_id: number;
  title: string | null;
  item_description: string | null;
  supplier_id: number;
  currency: string;
  price: Decimal;
  quantity: number;
  commission_rate: Decimal;
  booking_id: number | null;
  created: string;
  modified: string;
};

/** `POST api.php/placeorder` body. */
export type PlaceOrderRequest = {
  cart_id: number;
};

/** `payweb3/initiate.php` response, used to post to PayGate. */
export type PayGateInitiateResponse = {
  payment_id: string;
  checksum: string;
};

/** `paypal/create.php` response: either the PayPal order code or an error. */
export type PayPalCreateResponse = {
  paymentid?: number | string;
  eccode?: string;
  error?: string;
};

export type BreezoContextType = {
  carts: Cart[];
  cartItems: CartItem[];
  activeOrder: Order | null | undefined;
  orders: Order[];
  orderItems: OrderItem[];
  invoices: Invoice[];
  payments: SupplierPayment[];
  commission: SupplierCommission[];
  items: SupplierItem[];
  loading: boolean;
  fetchCarts: () => Promise<void>;
  fetchCartItems: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchInvoices: () => Promise<void>;
  fetchPayments: () => Promise<void>;
  fetchCommission: () => Promise<void>;
  fetchItems: () => Promise<void>;
  deleteItem: (itemId: number) => Promise<void>;
  setActiveOrderId: Dispatch<SetStateAction<number | string | undefined>>;
  createOrderFromCart: (cartId: number) => Promise<Order>;
  orderPaid: () => Promise<void>;
  fetchOrCreateCart: () => Promise<Cart | null>;
  addItemToCart: (cartId: number | null | undefined, itemData: AddCartItemRequest) => Promise<unknown>;
  isParentInCart: (id: number) => CartItem | undefined;
};

export type BreezoProviderProps = {
  children?: ReactNode;
  user: User | undefined;
  tenant: string;
  token: string;
};

/** Styling hooks shared by the nav-bar widgets. */
export type BreezoWidgetProps = {
  className?: string;
  style?: React.CSSProperties;
};

export type BreezoOrderIdProps = {
  id?: number | string;
};

export type CartToOrderProps = {
  paypalclientId?: string;
};

export type PayGateProps = {
  /** Resolves the order to pay for (created on demand for carts). */
  onGetOrder: () => Promise<Pick<Order, "id" | "total_price">>;
  onPaid: () => void;
};

export type PayGateButtonProps = {
  createOrder: () => Promise<unknown>;
  onApprove?: () => void;
  onError?: (error: unknown) => void;
};

export type PayNowButtonProps = PayGateProps;
