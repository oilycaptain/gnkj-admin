import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db, auth } from "./firebase";
import React from "react";
import {
  TrendingUp,
  MoreHorizontal,
  DollarSign,
  ClipboardList,
  Users,
  ShoppingBag
} from "lucide-react";


export default function Dashboard() {
  const [totalUsers, setTotalUsers] = useState(0);

  // Fetch users count
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const snapshot = await getDocs(collection(db, "users"));
        setTotalUsers(snapshot.size);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, []);

  const stats = [
    { title: "Total Sales", value: "$2,548.00", icon: DollarSign, trend: "+12.5%" },
    { title: "Total Orders", value: "184", icon: ClipboardList, trend: "+8.2%" },
    { title: "Total Users", value: totalUsers, icon: Users, trend: "+5.7%" },
    { title: "Avg Order Value", value: "$43.25", icon: ShoppingBag, trend: "+3.1%" },
  ];

  const recentActivities = [
    { action: "New order", user: "Customer #4829", time: "2 min ago" },
    { action: "Payment received", user: "Customer #3715", time: "15 min ago" },
    { action: "New user registered", user: "John Doe", time: "45 min ago" },
    { action: "Menu item updated", user: "Staff: Maria", time: "1 hour ago" },
  ];

  return (
    <div className="flex-1">
      {/* Dashboard Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 p-5 shadow-lg border border-gray-700 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-l from-purple-700/10 to-transparent rounded-bl-full"></div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-400 mr-1" />
                  <span className="text-xs text-green-400">{stat.trend}</span>
                </div>
              </div>
              <div className="p-2 rounded-lg bg-gray-700/50">
                <stat.icon className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-lg border border-gray-700 p-5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Recent Activities</h3>
            <button className="text-sm text-purple-400 hover:text-purple-300">View All</button>
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-700 last:border-0 last:pb-0">
                <div className="mt-1">
                  <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                </div>
                <div className="flex-1">
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-gray-400">{activity.user}</p>
                </div>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-lg border border-gray-700 p-5">
          <h3 className="text-lg font-semibold mb-6">Performance</h3>
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Completion Rate</span>
                <span className="text-sm font-medium">78%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Customer Satisfaction</span>
                <span className="text-sm font-medium">92%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '92%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Order Accuracy</span>
                <span className="text-sm font-medium">96%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '96%' }}></div>
              </div>
            </div>
          </div>
          <button className="w-full mt-6 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors">
            View Full Report
          </button>
        </div>
      </div>
    </div>
  );
}