import { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { auth } from "./firebase";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  ShoppingBag,
  Settings,
  Utensils,
  Box,
  DollarSign,
  Bell,
  ChevronDown,
  Search,
  MenuIcon,
  X,
} from "lucide-react";
import React from "react";

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [admin, setAdmin] = useState({ name: "Admin", photo: "" });
  const navigate = useNavigate();
  const location = useLocation();

  // Get current admin info from Firebase Auth
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setAdmin({
          name: user.displayName || "Admin",
          photo: user.photoURL || "",
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const sidebarLinks = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "User & Roles", icon: Users, path: "/users" },
    { name: "Menu Management", icon: Utensils, path: "/menu" },
    { name: "Cashier", icon: DollarSign, path: "/cashier" },
    { name: "Inventory", icon: Box, path: "/inventory" },
    { name: "Orders", icon: ClipboardList, path: "/orders" },
    { name: "Settings", icon: Settings, path: "/settings" },
  ];

  const getActivePage = () => {
    const currentPath = location.pathname;
    const activeLink = sidebarLinks.find(link => link.path === currentPath);
    return activeLink ? activeLink.name : "Dashboard";
  };

  const handleNavigation = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar - Updated to floating design */}
      <aside className={`fixed lg:sticky top-0 inset-y-0 left-0 z-50 w-64 bg-gray-800 border-r border-gray-700 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} lg:ml-6 lg:mt-6 lg:mb-6 lg:rounded-xl lg:shadow-xl lg:border lg:border-gray-700 lg:h-[calc(100vh-3rem)]`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-600 to-blue-500 flex items-center justify-center">
              <Utensils className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold">Garahe Ni Kuya Jo</h1>
          </div>
          <button 
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="p-4 mt-2">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <ul className="space-y-2">
            {sidebarLinks.map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => handleNavigation(item.path)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-3 text-gray-300 hover:bg-gray-700 transition-colors ${getActivePage() === item.name ? 'bg-gradient-to-r from-purple-700 to-purple-800 text-white shadow-lg' : ''}`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
          <div className="flex items-center gap-3">
            {admin.photo ? (
              <img
                src={admin.photo}
                alt="Admin"
                className="w-10 h-10 rounded-full border-2 border-gray-600"
              />
            ) : (
              <div className="w-10 h-10 rounded-full border-2 border-gray-600 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-sm font-bold text-gray-300">
                {admin.name.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{admin.name}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
            <button className="text-gray-400 hover:text-white">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Top Nav - Updated with more separation */}
        <header className="sticky top-0 z-30 flex items-center justify-between bg-gray-800 border-b border-gray-700 shadow-md px-6 py-4 lg:mx-6 lg:mt-6 lg:rounded-xl lg:border lg:border-gray-700">
          <div className="flex items-center">
            <button 
              className="lg:hidden mr-4 text-gray-400 hover:text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <MenuIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold">{getActivePage()}</h1>
          </div>
          
          <div className="flex items-center gap-5">
            {/* Search bar for larger screens */}
            <div className="hidden md:flex relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-64 pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            
            {/* Notification */}
            <button className="relative p-1 rounded-lg hover:bg-gray-700">
              <Bell className="w-6 h-6 text-gray-300" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            </button>
            
            {/* Admin Profile */}
            <div className="flex items-center gap-3 pl-2 border-l border-gray-700">
              {admin.photo ? (
                <img
                  src={admin.photo}
                  alt="Admin"
                  className="w-9 h-9 rounded-full border-2 border-gray-600"
                />
              ) : (
                <div className="w-9 h-9 rounded-full border-2 border-gray-600 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-sm font-bold text-gray-300">
                  {admin.name.charAt(0)}
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{admin.name}</p>
                <p className="text-xs text-gray-400">Admin</p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </header>

        {/* Page Content - Using Outlet from react-router-dom */}
        <main className="flex-1 p-6 bg-gray-900">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;