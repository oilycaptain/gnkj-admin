import React, { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { db } from "./firebase";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  ChevronUp,
  ChevronDown,
  Filter,
  List
} from "lucide-react";

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStock, setFilterStock] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [newItem, setNewItem] = useState({
    name: "",
    stock: 0,
    variants: []
  });
  const [newVariant, setNewVariant] = useState({ name: "", stock: 0 });

  // Fetch inventory data
  useEffect(() => {
    const q = query(collection(db, "inventory"), orderBy(sortField, sortDirection));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const items = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setInventory(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [sortField, sortDirection]);

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Calculate total stock including variants
  const calculateTotalStock = (item) => {
    if (!item.variants || item.variants.length === 0) return item.stock;
    
    return item.variants.reduce((total, variant) => total + (variant.stock || 0), item.stock || 0);
  };

  // Filter inventory based on search and stock filter
  const filteredInventory = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const totalStock = calculateTotalStock(item);
    
    let matchesStock = true;
    if (filterStock === "low") {
      matchesStock = totalStock < 50; // Low stock threshold
    } else if (filterStock === "out") {
      matchesStock = totalStock === 0;
    }
    
    return matchesSearch && matchesStock;
  });

  // Handle input changes for new item form
  const handleNewItemChange = (e) => {
    const { name, value } = e.target;
    setNewItem({
      ...newItem,
      [name]: name === "name" ? value : Number(value)
    });
  };

  // Handle variant input changes for new item
  const handleNewVariantChange = (e) => {
    const { name, value } = e.target;
    setNewVariant({
      ...newVariant,
      [name]: name === "name" ? value : Number(value)
    });
  };

  // Add variant to new item
  const addVariantToNewItem = () => {
    if (newVariant.name.trim() === "") return;
    
    setNewItem({
      ...newItem,
      variants: [...newItem.variants, { ...newVariant }]
    });
    
    setNewVariant({ name: "", stock: 0 });
  };

  // Remove variant from new item
  const removeVariantFromNewItem = (index) => {
    const updatedVariants = [...newItem.variants];
    updatedVariants.splice(index, 1);
    setNewItem({
      ...newItem,
      variants: updatedVariants
    });
  };

  // Handle variant input changes for editing item
  const handleEditVariantChange = (index, field, value) => {
    const updatedVariants = [...currentItem.variants];
    updatedVariants[index] = {
      ...updatedVariants[index],
      [field]: field === "name" ? value : Number(value)
    };
    
    setCurrentItem({
      ...currentItem,
      variants: updatedVariants
    });
  };

  // Add variant to current item (editing)
  const addVariantToCurrentItem = () => {
    if (newVariant.name.trim() === "") return;
    
    setCurrentItem({
      ...currentItem,
      variants: [...currentItem.variants, { ...newVariant }]
    });
    
    setNewVariant({ name: "", stock: 0 });
  };

  // Remove variant from current item (editing)
  const removeVariantFromCurrentItem = (index) => {
    const updatedVariants = [...currentItem.variants];
    updatedVariants.splice(index, 1);
    setCurrentItem({
      ...currentItem,
      variants: updatedVariants
    });
  };

  // Open edit modal
  const openEditModal = (item) => {
    setCurrentItem({ 
      ...item,
      variants: item.variants ? [...item.variants] : [] 
    });
    setNewVariant({ name: "", stock: 0 });
    setShowEditModal(true);
  };

  // Handle input changes for editing item
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setCurrentItem({
      ...currentItem,
      [name]: name === "name" ? value : Number(value)
    });
  };

  // Reset forms when modals are closed
  const closeAddModal = () => {
    setNewItem({ name: "", stock: 0, variants: [] });
    setNewVariant({ name: "", stock: 0 });
    setShowAddModal(false);
  };

  const closeEditModal = () => {
    setCurrentItem(null);
    setNewVariant({ name: "", stock: 0 });
    setShowEditModal(false);
  };

  // Add new item to inventory
  const addItem = async () => {
    if (!newItem.name) return;
    
    try {
      await addDoc(collection(db, "inventory"), {
        ...newItem,
        updatedAt: new Date()
      });
      closeAddModal();
    } catch (error) {
      console.error("Error adding document: ", error);
    }
  };

  // Update existing item
  const updateItem = async () => {
    if (!currentItem) return;
    
    try {
      await updateDoc(doc(db, "inventory", currentItem.id), {
        ...currentItem,
        updatedAt: new Date()
      });
      closeEditModal();
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  // Delete item from inventory
  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    
    try {
      await deleteDoc(doc(db, "inventory", id));
    } catch (error) {
      console.error("Error deleting document: ", error);
    }
  };

  // Render sort indicator
  const renderSortIndicator = (field) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 ml-1" />
    ) : (
      <ChevronDown className="w-4 h-4 ml-1" />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-400">Loading inventory...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg border border-gray-700 w-full max-w-2xl">
            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-semibold">Add New Item</h2>
              <button
                onClick={closeAddModal}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={newItem.name}
                    onChange={handleNewItemChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Item name"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Stock</label>
                  <input
                    type="number"
                    name="stock"
                    value={newItem.stock}
                    onChange={handleNewItemChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    min="0"
                  />
                </div>
              </div>
              
              <div className="border-t border-gray-700 pt-4">
                <h3 className="text-lg font-medium mb-3">Variants</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Variant Name</label>
                    <input
                      type="text"
                      name="name"
                      value={newVariant.name}
                      onChange={handleNewVariantChange}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Variant name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Variant Stock</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        name="stock"
                        value={newVariant.stock}
                        onChange={handleNewVariantChange}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="0"
                      />
                      <button
                        onClick={addVariantToNewItem}
                        className="px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
                        title="Add Variant"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
                
                {newItem.variants.length > 0 && (
                  <div className="bg-gray-700 rounded-lg p-3">
                    <div className="text-sm text-gray-400 mb-2">Current variants:</div>
                    <div className="space-y-2">
                      {newItem.variants.map((variant, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-gray-600 px-3 py-2 rounded"
                        >
                          <div>
                            <div className="font-medium">{variant.name}</div>
                            <div className="text-xs text-gray-300">Stock: {variant.stock}</div>
                          </div>
                          <button
                            onClick={() => removeVariantFromNewItem(index)}
                            className="text-red-400 hover:text-red-300"
                            title="Remove Variant"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-gray-700 flex justify-end gap-2">
              <button
                onClick={closeAddModal}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={addItem}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEditModal && currentItem && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg border border-gray-700 w-full max-w-2xl">
            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold">Edit Item</h2>
                <div className="text-sm text-gray-400 mt-1">ID: {currentItem.id}</div>
              </div>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={currentItem.name}
                    onChange={handleEditChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Stock</label>
                  <input
                    type="number"
                    name="stock"
                    value={currentItem.stock}
                    onChange={handleEditChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    min="0"
                  />
                </div>
              </div>
              
              <div className="border-t border-gray-700 pt-4">
                <h3 className="text-lg font-medium mb-3">Variants</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Variant Name</label>
                    <input
                      type="text"
                      name="name"
                      value={newVariant.name}
                      onChange={handleNewVariantChange}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Variant name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Variant Stock</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        name="stock"
                        value={newVariant.stock}
                        onChange={handleNewVariantChange}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="0"
                      />
                      <button
                        onClick={addVariantToCurrentItem}
                        className="px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
                        title="Add Variant"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
                
                {currentItem.variants && currentItem.variants.length > 0 && (
                  <div className="bg-gray-700 rounded-lg p-3">
                    <div className="text-sm text-gray-400 mb-2">Current variants:</div>
                    <div className="space-y-3">
                      {currentItem.variants.map((variant, index) => (
                        <div
                          key={index}
                          className="bg-gray-600 px-3 py-2 rounded"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-gray-400 mb-1">Name</label>
                                <input
                                  type="text"
                                  value={variant.name}
                                  onChange={(e) => handleEditVariantChange(index, "name", e.target.value)}
                                  className="w-full px-2 py-1 bg-gray-500 border border-gray-400 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-400 mb-1">Stock</label>
                                <input
                                  type="number"
                                  value={variant.stock}
                                  onChange={(e) => handleEditVariantChange(index, "stock", e.target.value)}
                                  className="w-full px-2 py-1 bg-gray-500 border border-gray-400 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                  min="0"
                                />
                              </div>
                            </div>
                            <button
                              onClick={() => removeVariantFromCurrentItem(index)}
                              className="text-red-400 hover:text-red-300 ml-2 mt-5"
                              title="Remove Variant"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-gray-700 flex justify-end gap-2">
              <button
                onClick={closeEditModal}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={updateItem}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Inventory Management</h1>
        <p className="text-gray-400">Manage your restaurant's inventory items</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <select
              value={filterStock}
              onChange={(e) => setFilterStock(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none"
            >
              <option value="all">All Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-750">
                <th
                  className="px-4 py-3 text-left cursor-pointer"
                  onClick={() => handleSort("name")}
                >
                  <div className="flex items-center">
                    Name
                    {renderSortIndicator("name")}
                  </div>
                </th>
                <th
                  className="px-4 py-3 text-left cursor-pointer"
                  onClick={() => handleSort("stock")}
                >
                  <div className="flex items-center">
                    Stock
                    {renderSortIndicator("stock")}
                  </div>
                </th>
                <th className="px-4 py-3 text-left">Variants</th>
                <th className="px-4 py-3 text-left">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                    No inventory items found. {searchTerm && "Try a different search term."}
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const totalStock = calculateTotalStock(item);
                  const variantCount = item.variants ? item.variants.length : 0;
                  
                  return (
                    <tr key={item.id} className="border-t border-gray-700 hover:bg-gray-750">
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3">
                        <div
                          className={
                            totalStock === 0
                              ? "text-red-400 font-medium"
                              : totalStock < 50
                              ? "text-yellow-400 font-medium"
                              : ""
                          }
                        >
                          {totalStock}
                          {totalStock < 50 && (
                            <span className="text-xs ml-1">
                              {totalStock === 0 ? "(Out of stock)" : "(Low stock)"}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {variantCount > 0 ? (
                          <div className="flex items-center gap-1">
                            <List className="w-4 h-4 text-gray-400" />
                            <span>{variantCount} variant{variantCount !== 1 ? 's' : ''}</span>
                          </div>
                        ) : (
                          <span className="text-gray-500">No variants</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.updatedAt
                          ? new Date(item.updatedAt.seconds * 1000).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => deleteItem(item.id)}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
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

      {/* Summary */}
      <div className="mt-4 text-sm text-gray-400">
        Showing {filteredInventory.length} of {inventory.length} items
        {searchTerm && ` matching "${searchTerm}"`}
        {filterStock !== "all" && ` with ${filterStock} stock`}
      </div>
    </div>
  );
};

export default Inventory;