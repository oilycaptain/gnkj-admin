import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  where,
  orderBy,
  setDoc
} from "firebase/firestore";

import { db } from "./firebase";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  ChevronDown,
  X,
  Save,
  Loader
} from "lucide-react";
import React, { useEffect, useState } from "react";


const Menu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    documentId: "",
    name: "",
    category: "",
    price: "",
    available: true,
    items: [{ inventoryId: "", name: "", quantity: 1, unlimited: false }],
    addons: [] // Changed to array of addon objects
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [categories, setCategories] = useState([]);
  const [documentIds, setDocumentIds] = useState([]);

  // Fetch menu items
  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, "menu"));
      const items = [];
      const cats = new Set(["all"]);
      const ids = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({ id: doc.id, ...data });
        if (data.category) cats.add(data.category);
        ids.push(doc.id);
      });
      
      setMenuItems(items);
      setCategories(Array.from(cats));
      setDocumentIds(ids);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  // Handle item array changes
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];
    updatedItems[index][field] = value;
    setFormData({
      ...formData,
      items: updatedItems
    });
  };

  // Handle addon array changes
  const handleAddonChange = (index, field, value) => {
    const updatedAddons = [...formData.addons];
    updatedAddons[index][field] = field === "price" || field === "quantity" 
      ? parseFloat(value) || 0 
      : field === "unlimited" 
        ? value === "true" || value === true
        : value;
    
    setFormData({
      ...formData,
      addons: updatedAddons
    });
  };

  // Add new item to the items array
  const addNewItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { inventoryId: "", name: "", quantity: 1, unlimited: false }]
    });
  };

  // Add new addon to the addons array
  const addNewAddon = () => {
    setFormData({
      ...formData,
      addons: [...formData.addons, { inventoryId: "", name: "", price: 0, quantity: 1, unlimited: false }]
    });
  };

  // Remove item from the items array
  const removeItem = (index) => {
    if (formData.items.length <= 1) return;
    const updatedItems = [...formData.items];
    updatedItems.splice(index, 1);
    setFormData({
      ...formData,
      items: updatedItems
    });
  };

  // Remove addon from the addons array
  const removeAddon = (index) => {
    const updatedAddons = [...formData.addons];
    updatedAddons.splice(index, 1);
    setFormData({
      ...formData,
      addons: updatedAddons
    });
  };

  // Open modal for adding new item
  const openAddModal = () => {
    setFormData({
      documentId: "",
      name: "",
      category: "",
      price: "",
      available: true,
      items: [{ inventoryId: "", name: "", quantity: 1, unlimited: false }],
      addons: [] // Reset addons
    });
    setEditingId(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an item
  const openEditModal = (item) => {
    setFormData({
      documentId: item.id || "",
      name: item.name || "",
      category: item.category || "",
      price: item.price?.toString() || "",
      available: item.available || true,
      items: item.items || [{ inventoryId: "", name: "", quantity: 1, unlimited: false }],
      addons: item.addons || [] // Include addons as array of objects
    });
    setEditingId(item.id);
    setIsModalOpen(true);
  };

  // Save item (add or update)
  const handleSaveItem = async (e) => {
    e.preventDefault();
    try {
      const itemData = {
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        available: formData.available,
        items: formData.items.map(item => ({
          ...item,
          quantity: parseInt(item.quantity) || 1
        })),
        addons: formData.addons.map(addon => ({
          ...addon,
          price: parseFloat(addon.price) || 0,
          quantity: parseInt(addon.quantity) || 1
        }))
      };

      if (editingId) {
        // Update existing item
        const itemRef = doc(db, "menu", editingId);
        await updateDoc(itemRef, itemData);
      } else {
        // Add new item with custom document ID if provided
        if (formData.documentId) {
          // For custom document ID, we need to use setDoc instead of addDoc
          await setDoc(doc(db, "menu", formData.documentId), itemData);
        } else {
          // Let Firestore auto-generate the ID
          await addDoc(collection(db, "menu"), itemData);
        }
      }
      
      setIsModalOpen(false);
      fetchMenuItems();
    } catch (error) {
      console.error("Error saving menu item:", error);
    }
  };

  // Delete menu item
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this menu item?")) {
      try {
        await deleteDoc(doc(db, "menu", id));
        fetchMenuItems();
      } catch (error) {
        console.error("Error deleting menu item:", error);
      }
    }
  };

  // Filter and search items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h2 className="text-2xl font-bold mb-4 md:mb-0">Menu Management</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search menu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
            />
          </div>
          <div className="relative">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="pl-3 pr-8 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white appearance-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>
      </div>

      {/* Menu Table */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader className="w-8 h-8 text-purple-500 animate-spin" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            {searchTerm || filterCategory !== "all" 
              ? "No menu items match your search criteria." 
              : "No menu items found. Add your first menu item!"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Price</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Items</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Addons</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id} className="border-b border-gray-700 hover:bg-gray-750">
                    <td className="px-4 py-3 font-medium">{item.name}</td>
                    <td className="px-4 py-3 text-gray-300">{item.category}</td>
                    <td className="px-4 py-3">₱{item.price?.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      {item.items && item.items.length > 0 ? (
                        <div className="text-sm text-gray-400">
                          {item.items.length} component(s)
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">No items</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {item.addons && item.addons.length > 0 ? (
                        <div className="text-sm text-gray-400">
                          {item.addons.length} addon(s)
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">No addons</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.available
                            ? "bg-green-900/30 text-green-400"
                            : "bg-red-900/30 text-red-400"
                        }`}
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1 text-blue-400 hover:text-blue-300"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1 text-red-400 hover:text-red-300"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Adding/Editing Menu Items */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  {editingId ? "Edit Menu Item" : "Add New Menu Item"}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Document ID</label>
                    <input
                      type="text"
                      name="documentId"
                      value={formData.documentId}
                      onChange={handleInputChange}
                      placeholder="e.g., burger_69, bagnet_99"
                      disabled={editingId} // Can't change document ID when editing
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white disabled:opacity-50"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {editingId 
                        ? "Document ID cannot be changed after creation" 
                        : "Unique identifier for this menu item (e.g., burger_69)"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Category</label>
                    <input
                      type="text"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Price</label>
                    <input
                      type="number"
                      step="0.01"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="available"
                        checked={formData.available}
                        onChange={handleInputChange}
                        className="mr-2 h-4 w-4 text-purple-600 rounded focus:ring-purple-500 bg-gray-700 border-gray-600"
                      />
                      <span className="text-sm text-gray-400">Available</span>
                    </label>
                  </div>
                </div>

                {/* Addons Section */}
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-lg font-medium">Addons</h4>
                    <button
                      type="button"
                      onClick={addNewAddon}
                      className="flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300"
                    >
                      <Plus className="w-4 h-4" />
                      Add Addon
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formData.addons.map((addon, index) => (
                      <div key={index} className="bg-gray-750 p-3 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-400">Addon {index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeAddon(index)}
                            className="text-red-400 hover:text-red-300 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Inventory ID</label>
                            <input
                              type="text"
                              value={addon.inventoryId || ""}
                              onChange={(e) => handleAddonChange(index, "inventoryId", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Name</label>
                            <input
                              type="text"
                              value={addon.name || ""}
                              onChange={(e) => handleAddonChange(index, "name", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Price</label>
                            <input
                              type="number"
                              step="0.01"
                              value={addon.price || 0}
                              onChange={(e) => handleAddonChange(index, "price", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Quantity</label>
                            <input
                              type="number"
                              value={addon.quantity || 1}
                              onChange={(e) => handleAddonChange(index, "quantity", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div className="flex items-end">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={addon.unlimited || false}
                                onChange={(e) => handleAddonChange(index, "unlimited", e.target.checked)}
                                className="mr-2 h-3 w-3 text-purple-600 rounded focus:ring-purple-500 bg-gray-700 border-gray-600"
                              />
                              <span className="text-xs text-gray-400">Unlimited</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                    {formData.addons.length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-sm">
                        No addons added. Click "Add Addon" to add one.
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-lg font-medium">Items</h4>
                    <button
                      type="button"
                      onClick={addNewItem}
                      className="flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300"
                    >
                      <Plus className="w-4 h-4" />
                      Add Item
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formData.items.map((item, index) => (
                      <div key={index} className="bg-gray-750 p-3 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-400">Item {index + 1}</span>
                          {formData.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="text-red-400 hover:text-red-300 text-sm"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Inventory ID</label>
                            <input
                              type="text"
                              value={item.inventoryId}
                              onChange={(e) => handleItemChange(index, "inventoryId", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Name</label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => handleItemChange(index, "name", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1">Quantity</label>
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                              className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-white text-sm"
                            />
                          </div>
                          <div className="flex items-end">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={item.unlimited}
                                onChange={(e) => handleItemChange(index, "unlimited", e.target.checked)}
                                className="mr-2 h-3 w-3 text-purple-600 rounded focus:ring-purple-500 bg-gray-700 border-gray-600"
                              />
                              <span className="text-xs text-gray-400">Unlimited</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {editingId ? "Update Item" : "Save Item"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;