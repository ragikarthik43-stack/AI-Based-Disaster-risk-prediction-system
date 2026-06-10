/**
 * Sidebar Navigation Component
 * ============================
 * Matches the target UI: "DisasterAI / Risk Prediction" branding,
 * MENU section label, colored icons, user profile at bottom.
 */

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineChartBarSquare,
  HiOutlineCloudArrowDown,
  HiOutlineBolt,
  HiOutlineClock,
  HiOutlineBellAlert,
  HiOutlineCog6Tooth,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineGlobeAlt,
} from 'react-icons/hi2';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: HiOutlineChartBarSquare, color: 'text-blue-400' },
  { path: '/predict/flood', label: 'Flood Prediction', icon: HiOutlineCloudArrowDown, color: 'text-cyan-400' },
  { path: '/predict/cyclone', label: 'Cyclone Prediction', icon: HiOutlineBolt, color: 'text-purple-400' },
  { path: '/history', label: 'Prediction History', icon: HiOutlineClock, color: 'text-amber-400' },
  { path: '/alerts', label: 'Alerts', icon: HiOutlineBellAlert, color: 'text-red-400' },
];

const adminItems = [
  { path: '/admin', label: 'Admin Panel', icon: HiOutlineCog6Tooth, color: 'text-gray-400' },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const linkClasses = (isActive) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/20 text-white border border-blue-500/20'
        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 pb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
          <HiOutlineGlobeAlt className="w-6 h-6 text-white" />
        </div>
        <div className="overflow-hidden">
          <h1 className="text-base font-bold text-white whitespace-nowrap leading-tight">DisasterAI</h1>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">Risk Prediction</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        <p className="px-4 py-2 text-[10px] font-semibold text-gray-600 uppercase tracking-widest">
          Menu
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => linkClasses(isActive)}
          >
            <item.icon className={`w-5 h-5 flex-shrink-0 ${location.pathname === item.path ? 'text-white' : item.color}`} />
            <span>{item.label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="my-3 border-t border-white/5" />
            {adminItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => linkClasses(isActive)}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${location.pathname === item.path ? 'text-white' : item.color}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-white">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="overflow-hidden min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.username}</p>
            <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200 font-medium"
        >
          <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-800/90 backdrop-blur border border-white/10 text-white"
      >
        {mobileOpen ? <HiOutlineXMark className="w-5 h-5" /> : <HiOutlineBars3 className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-[220px] bg-[#0d1225]/95 backdrop-blur-xl border-r border-white/5 z-50 transform transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col h-screen sticky top-0 bg-[#0d1225]/80 backdrop-blur-xl border-r border-white/5 w-[220px]">
        {sidebarContent}
      </aside>
    </>
  );
}
