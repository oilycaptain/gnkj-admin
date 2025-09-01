import { useState, useEffect } from "react";
import {
  collection,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  CheckCircle,
  XCircle,
  Trash2,
  Clock,
  PlayCircle,
  Eye,
  Loader,
} from "lucide-react";
import React from "react";

/**
 * Orders.jsx — full version with quantities multiplied by orderQuantity (to match customer app)
 */

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 2,
});

const safePeso = (num) => {
  const n = Number(num || 0);
  return currency.format(isFinite(n) ? n : 0);
};

const formatTimestamp = (timestamp) => {
  if (!timestamp) return "N/A";
  try {
    if (typeof timestamp?.toDate === "function") {
      return timestamp.toDate().toLocaleString();
    }
    const d = new Date(timestamp);
    if (!isNaN(d.getTime())) return d.toLocaleString();
  } catch (_) {}
  return "N/A";
};

// Get items from order (handles both items and itemsList)
const getOrderItems = (order) => {
  return order.itemsList || order.items || [];
};

const getItemsGroups = (order) => Array.isArray(order?.items) ? order.items : [];

const calculateTotalItems = (order) => {
  const groups = getItemsGroups(order);
  let total = 0;
  groups.forEach((group) => {
    const multiplier = Number(group?.orderQuantity) || 1;
    if (Array.isArray(group.itemsList)) {
      total += group.itemsList.reduce((sum, it) => sum + (Number(it?.quantity) || 0) * multiplier, 0);
    }
    if (Array.isArray(group.addons)) {
      total += group.addons.reduce((sum, ad) => sum + (Number(ad?.quantity) || 0) * multiplier, 0);
    }
  });
  
  // Also count items from the old structure for backward compatibility
  const items = getOrderItems(order);
  if (items.length > 0) {
    total += items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  }
  
  // Count items from addons in the old structure
  if (order.addons && order.addons.length > 0) {
    total += order.addons.reduce((sum, addon) => sum + (addon.quantity || 0), 0);
  }
  
  return total;
};

const computeOrderTotalFallback = (order) => {
  if (order?.totalPrice) return Number(order.totalPrice);
  if (order?.orderPrice) return Number(order.orderPrice);

  let total = 0;
  const groups = getItemsGroups(order);
  groups.forEach((group) => {
    const multiplier = Number(group?.orderQuantity) || 1;
    const groupPrice = Number(group?.orderPrice) || 0;
    total += groupPrice * multiplier;
    if (Array.isArray(group.addons)) {
      total += group.addons.reduce((sum, a) => sum + (Number(a?.quantity) || 0) * (Number(a?.price) || 0) * multiplier, 0);
    }
  });
  return total;
};

const statusStyles = {
  pending: "bg-yellow-500/20 text-yellow-300 border-yellow-500/50",
  approved: "bg-blue-500/20 text-blue-300 border-blue-500/50",
  active: "bg-green-500/20 text-green-300 border-green-500/50",
  completed: "bg-purple-500/20 text-purple-300 border-purple-500/50",
  cancelled: "bg-red-500/20 text-red-300 border-red-500/50",
};

const StatusBadge = ({ status }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusStyles[status] || "bg-gray-500/20 text-gray-300 border-gray-500/50"}`}>
    {status ? status.charAt(0).toUpperCase() + status.slice(1) : "N/A"}
  </span>
);

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewDetails, setViewDetails] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const q = query(collection(db, "orders"), orderBy("orderTimestamp", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const data = [];
        querySnapshot.forEach((d) => data.push({ id: d.id, ...d.data() }));
        setOrders(data);
        setLoading(false);
      },
      (err) => {
        console.error("onSnapshot error:", err);
        setError("Failed to load orders. Check Firestore rules or network.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status: newStatus });
    } catch (e) {
      console.error("Error updating order status:", e);
      alert("Failed to update order status. See console for details.");
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      await deleteDoc(doc(db, "orders", orderId));
    } catch (e) {
      console.error("Error deleting order:", e);
      alert("Failed to delete order. See console for details.");
    }
  };

  const openDetails = (order) => {
    setSelectedOrder(order);
    setViewDetails(true);
  };

  const closeDetails = () => {
    setViewDetails(false);
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader size={32} className="animate-spin text-purple-500" />
        <span className="ml-2">Loading orders...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Orders Management</h1>
        <p className="text-gray-400">Manage and track customer orders</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-sm">{error}</div>
      )}

      <div className="bg-gray-800 rounded-xl border border-gray-700 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-750">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Order</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Items</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Total</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {orders.length === 0 ? (
                <tr><td colSpan="7" className="px-4 py-8 text-center text-gray-400">No orders found</td></tr>
              ) : (
                orders.map((order) => {
                  const totalItems = calculateTotalItems(order);
                  const displayTotal = computeOrderTotalFallback(order);
                  return (
                    <tr key={order.id} className="hover:bg-gray-750/50 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">{order?.name || "Order"}</div>
                        <div className="text-xs text-gray-400">#{String(order.id).slice(0, 8)}</div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap"><div className="text-sm text-white">{order?.userName || "N/A"}</div></td>
                      <td className="px-4 py-4 whitespace-nowrap"><div className="text-sm text-white">{totalItems} items</div></td>
                      <td className="px-4 py-4 whitespace-nowrap"><div className="text-sm font-medium text-white">{safePeso(displayTotal)}</div></td>
                      <td className="px-4 py-4 whitespace-nowrap"><div className="text-sm text-gray-300">{formatTimestamp(order?.orderTimestamp)}</div></td>
                      <td className="px-4 py-4 whitespace-nowrap"><StatusBadge status={order?.status} /></td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {order?.status === "pending" && (<><button onClick={() => updateOrderStatus(order.id, "approved")} className="p-1.5 bg-blue-600/20 hover:bg-blue-600/40 rounded-lg transition-colors" title="Approve Order"><CheckCircle size={16} className="text-blue-300" /></button><button onClick={() => updateOrderStatus(order.id, "cancelled")} className="p-1.5 bg-red-600/20 hover:bg-red-600/40 rounded-lg transition-colors" title="Cancel Order"><XCircle size={16} className="text-red-300" /></button></>)}
                          {order?.status === "approved" && (<button onClick={() => updateOrderStatus(order.id, "active")} className="p-1.5 bg-green-600/20 hover:bg-green-600/40 rounded-lg transition-colors" title="Mark as Active"><PlayCircle size={16} className="text-green-300" /></button>)}
                          {order?.status === "active" && (<button onClick={() => updateOrderStatus(order.id, "completed")} className="p-1.5 bg-purple-600/20 hover:bg-purple-600/40 rounded-lg transition-colors" title="Mark as Completed"><CheckCircle size={16} className="text-purple-300" /></button>)}
                          <button onClick={() => openDetails(order)} className="p-1.5 bg-gray-600/20 hover:bg-gray-600/40 rounded-lg transition-colors" title="View Details"><Eye size={16} className="text-gray-300" /></button>
                          <button onClick={() => { if (window.confirm("Are you sure you want to delete this order?")) deleteOrder(order.id); }} className="p-1.5 bg-red-600/20 hover:bg-red-600/40 rounded-lg transition-colors" title="Delete Order"><Trash2 size={16} className="text-red-300" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewDetails && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl border border-gray-700 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Order Details</h2>
              <button onClick={closeDetails} className="text-gray-400 hover:text-white"><XCircle size={24} /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><h3 className="text-sm font-medium text-gray-400 mb-1">Order ID</h3><p className="text-white">#{String(selectedOrder.id).slice(0, 8)}</p></div>
                <div><h3 className="text-sm font-medium text-gray-400 mb-1">Order Date</h3><p className="text-white">{formatTimestamp(selectedOrder?.orderTimestamp)}</p></div>
                <div><h3 className="text-sm font-medium text-gray-400 mb-1">Customer Name</h3><p className="text-white">{selectedOrder?.userName || "N/A"}</p></div>
                <div><h3 className="text-sm font-medium text-gray-400 mb-1">Status</h3><div className="mt-1"><StatusBadge status={selectedOrder?.status} /></div></div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-white mb-3">Order Items</h3>
                <div className="bg-gray-750 rounded-lg p-4 space-y-4">
                  {/* Show old structure items for backward compatibility */}
                  {getOrderItems(selectedOrder).length > 0 && (
                    <div className="mb-3">
                      <h4 className="font-medium text-white mb-2">Main Items</h4>
                      <div className="space-y-2">
                        {getOrderItems(selectedOrder).map((item, index) => (
                          <div key={index} className="flex justify-between">
                            <span className="text-gray-300">
                              {item.quantity}x {item.name}
                              {item.selectedVariant && ` (${item.selectedVariant})`}
                              {item.unlimited && " • Unlimited"}
                            </span>
                            <span className="text-white">
                              {item.price ? safePeso(item.price * item.quantity) : "Included"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Show old structure addons for backward compatibility */}
                  {selectedOrder.addons && selectedOrder.addons.length > 0 && (
                    <div className="mb-3">
                      <h4 className="font-medium text-white mb-2">Add-ons</h4>
                      <div className="space-y-2">
                        {selectedOrder.addons.map((addon, index) => (
                          <div key={index} className="flex justify-between">
                            <span className="text-gray-300">
                              {addon.quantity}x {addon.name}
                              {addon.unlimited && " • Unlimited"}
                            </span>
                            <span className="text-white">{safePeso(addon.price * addon.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Show new structure items (groups) */}
                  {getItemsGroups(selectedOrder).map((group, gIdx) => {
                    const multiplier = Number(group?.orderQuantity) || 1;
                    return (
                      <div key={gIdx} className="border-b border-gray-600 pb-3">
                        <h4 className="font-medium text-white mb-2">{group?.name || `Item Group ${gIdx+1}`} {multiplier > 1 ? `x${multiplier}` : ""}</h4>
                        <div className="space-y-2">
                          {Array.isArray(group.itemsList) && group.itemsList.map((item, idx) => {
                            const qty = (Number(item?.quantity) || 0) * multiplier;
                            const linePrice = (Number(item?.price) || 0) * qty;
                            return (
                              <div key={idx} className="flex justify-between">
                                <span className="text-gray-300">{qty}x {item?.name || item?.inventoryId}{item?.selectedVariant ? ` (${item.selectedVariant})` : ""}{item?.unlimited ? " • Unlimited" : ""}</span>
                                <span className="text-white">{linePrice > 0 ? safePeso(linePrice) : "Included"}</span>
                              </div>
                            );
                          })}
                        </div>
                        {Array.isArray(group.addons) && group.addons.length > 0 && (
                          <div className="mt-3">
                            <h5 className="font-medium text-white mb-1">Add-ons</h5>
                            <div className="space-y-2">
                              {group.addons.map((addon, idx) => {
                                const qty = (Number(addon?.quantity) || 0) * multiplier;
                                const price = Number(addon?.price) || 0;
                                return (
                                  <div key={idx} className="flex justify-between">
                                    <span className="text-gray-300">{qty}x {addon?.name || addon?.inventoryId}{addon?.unlimited ? " • Unlimited" : ""}</span>
                                    <span className="text-white">{safePeso(qty*price)}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        {group?.allergyNote && String(group.allergyNote).trim().length > 0 && (
                          <div className="mt-3">
                            <h5 className="font-medium text-red-400 mb-1">Allergy Note</h5>
                            <p className="text-red-300 text-sm">{group.allergyNote}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  
                  <div className="pt-3 border-t border-gray-600 flex justify-between font-medium text-lg">
                    <span className="text-gray-300">Total</span>
                    <span className="text-white">{safePeso(computeOrderTotalFallback(selectedOrder))}</span>
                  </div>
                </div>
              </div>
              
              {/* Show order-level allergy note for backward compatibility */}
              {selectedOrder.allergyNote && (
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-1">Allergy Note</h3>
                  <p className="text-white bg-red-500/10 p-3 rounded-lg">{selectedOrder.allergyNote}</p>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-700 flex justify-end space-x-3">
              <button onClick={closeDetails} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;