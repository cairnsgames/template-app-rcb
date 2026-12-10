import { createContext, useEffect, useMemo, useState } from "react";
import useEventing from "../../eventing/useeventing";
import eventing from "../../eventing/eventing";
import { apiFetch } from "../../../functions/apifetch";
import { logUntypedResponse } from "../../../functions/loguntypedresponse";
import {
  AddCartItemRequest,
  BreezoContextType,
  BreezoProviderProps,
  Cart,
  CartItem,
  Invoice,
  Order,
  OrderItem,
  PlaceOrderRequest,
  SupplierCommission,
  SupplierItem,
  SupplierPayment,
} from "../breezo.types";

export const BreezoContext = createContext<BreezoContextType | undefined>(undefined);

export const BreezoProvider = ({ children, user, tenant, token }: BreezoProviderProps) => {
  const [carts, setCarts] = useState<Cart[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<SupplierPayment[]>([]);
  const [commission, setCommission] = useState<SupplierCommission[]>([]);
  const [items, setItems] = useState<SupplierItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [canFetch, setCanFetch] = useState(false);
  const [activeOrder, setActiveOrder] = useState<Order | null | undefined>();
  const [activeOrderId, setActiveOrderId] = useState<number | string | undefined>();

  const api = process.env.REACT_APP_BREEZO_API;
  if (!api) {
    throw new Error("BreezoProvider: REACT_APP_BREEZO_API environment variable is required");
  }

  const request = <TResponse, TBody = undefined>(
    path: string,
    method: "GET" | "POST" | "DELETE" = "GET",
    body?: TBody,
  ) => apiFetch<TResponse, TBody>(api, path, { method, body, tenant, token });

  /** GETs `path` and stores the result, logging (not throwing) on failure like the original fetchers. */
  const load = async <T,>(path: string, store: (data: T) => void, label: string) => {
    setLoading(true);
    try {
      store(await request<T>(path));
    } catch (error) {
      console.error(`Error fetching ${label}:`, error);
    }
    setLoading(false);
  };

  const fetchCarts = () => load<Cart[]>(`api.php/user/${user?.id}/cart`, setCarts, "carts");
  const fetchOrders = () => load<Order[]>(`api.php/user/${user?.id}/orders`, setOrders, "orders");
  const fetchInvoices = () => load<Invoice[]>(`api.php/user/${user?.id}/invoices`, setInvoices, "invoices");
  // Supplier endpoints use the user id as the supplier id.
  const fetchPayments = () => load<SupplierPayment[]>(`api.php/supplier/${user?.id}/payments`, setPayments, "payments");
  const fetchCommission = () =>
    load<SupplierCommission[]>(`api.php/supplier/${user?.id}/commission`, setCommission, "commission");
  const fetchItems = () => load<SupplierItem[]>(`api.php/supplier/${user?.id}/items`, setItems, "items");

  const fetchCartItems = async () => {
    if (carts.length === 0) {
      setCartItems([]);
      return;
    }
    await load<CartItem[] | null>(`api.php/cart/${carts[0].id}/items`, (data) => setCartItems(data ?? []), "cart items");
  };

  const fetchOrderItems = async () => {
    if (!activeOrder) {
      setOrderItems([]);
      return;
    }
    await load<OrderItem[]>(`api.php/order/${activeOrder.id}/items`, setOrderItems, "order items");
  };

  const eventReload = () => {
    fetchCarts();
    fetchOrders();
  };

  useEventing("breezo", "reload", eventReload);

  useEffect(() => {
    setCanFetch(!!user?.id && token !== "");
  }, [user, token]);

  useEffect(() => {
    if (orders.length > 0 && activeOrderId) {
      setActiveOrder(orders.find((o) => o.id === Number(activeOrderId)));
    } else {
      setActiveOrder(null);
    }
  }, [orders, activeOrderId]);

  useEffect(() => {
    if (canFetch) {
      fetchCarts();
      fetchOrders();
      fetchInvoices();
      fetchPayments();
      fetchCommission();
      fetchItems();
    }
  }, [canFetch]);

  useEffect(() => {
    if (canFetch) {
      fetchOrderItems();
    }
  }, [activeOrder]);

  useEffect(() => {
    if (canFetch) {
      fetchCartItems();
    }
  }, [carts]);

  const deleteItem = async (itemId: number) => {
    setLoading(true);
    try {
      await request(`api.php/cart_item/${itemId}`, "DELETE");
      setCartItems((prev) => prev.filter((c) => c.id !== itemId));
      fetchCarts();
    } catch (error) {
      console.error("Error deleting cart item:", error);
    }
    setLoading(false);
  };

  const fetchOrCreateCart = async (): Promise<Cart | null> => {
    if (!user?.id) return null;
    setLoading(true);
    try {
      const data = await request<Cart[]>(`api.php/user/${user.id}/cart`);

      if (data && data.length > 0) {
        setCarts(data);
        return data[0];
      }
      const newCart = await request<Cart | Cart[], { userid: number }>("api.php/cart", "POST", { userid: user.id });
      const cartData = Array.isArray(newCart) && newCart.length > 0 ? newCart[0] : (newCart as Cart);
      setCarts([cartData]);
      return cartData;
    } catch (error) {
      console.error("Error fetching/creating cart:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const addItemToCart: BreezoContextType["addItemToCart"] = async (cartId, itemData) => {
    const resolvedCartId = cartId ?? (await fetchOrCreateCart())?.id;
    setLoading(true);
    try {
      const response = await request<unknown, AddCartItemRequest>("api.php/cart_item", "POST", {
        ...itemData,
        cart_id: resolvedCartId,
      });
      eventing.publish("breezo", "reload", {});
      await fetchCartItems();
      return logUntypedResponse<unknown>("breezoprovider.addItemToCart", response);
    } catch (error) {
      console.error("Error adding item to cart:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createOrderFromCart = (cartId: number) =>
    request<Order, PlaceOrderRequest>("api.php/placeorder", "POST", { cart_id: cartId });

  const orderPaid = async () => {
    setTimeout(() => {
      fetchOrders();
    }, 750);
  };

  const isParentInCart = (id: number) =>
    cartItems.find((item) => item.parent_id === id && (item.item_type_id === 1 || item.item_type_id === 3));

  const values = useMemo<BreezoContextType>(
    () => ({
      carts,
      cartItems,
      activeOrder,
      orders,
      orderItems,
      invoices,
      payments,
      commission,
      items,
      loading,
      fetchCarts,
      fetchCartItems,
      fetchOrders,
      fetchInvoices,
      fetchPayments,
      fetchCommission,
      fetchItems,
      deleteItem,
      setActiveOrderId,
      createOrderFromCart,
      orderPaid,
      fetchOrCreateCart,
      addItemToCart,
      isParentInCart,
    }),
    [carts, cartItems, activeOrder, orders, orderItems, invoices, payments, commission, items, loading, user, tenant, token],
  );

  return <BreezoContext.Provider value={values}>{children}</BreezoContext.Provider>;
};

export default BreezoProvider;
