import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  FileSearch,
  Sparkles,
  Mic,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/ats-checker', label: 'ATS Resume Checker', icon: FileSearch },
  { to: '/resume-optimizer', label: 'Resume Optimizer', icon: Sparkles },
  { to: '/mock-interview', label: 'Mock Interview', icon: Mic },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-8 px-2 pt-1">
          <Logo size="md" />
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#F5F5F5]'
                    : 'text-[#999999] hover:bg-white/[0.04] hover:text-[#F5F5F5]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-[#D97736]/35 bg-gradient-to-r from-[#D97736]/20 to-[#E7B66B]/10 shadow-[0_0_20px_-6px_rgba(217,119,54,0.45)]"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 ${
                    isActive ? 'text-[#E7B66B]' : 'text-[#999999]'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/[0.08] pt-4">
        <NavLink
          to="/profile"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all ${
            location.pathname === '/profile'
              ? 'border-[#D97736]/45 bg-[#D97736]/15 shadow-[0_0_20px_-6px_rgba(217,119,54,0.4)]'
              : 'border-transparent bg-white/[0.03] hover:border-white/[0.1] hover:bg-white/[0.06]'
          }`}
        >
          <img
            src={
              user?.profile ||
              'https://res.cloudinary.com/dwv7t8jvx/image/upload/v1771443605/profilepic_hh9twv.jpg'
            }
            alt={user?.name || 'User'}
            className="h-9 w-9 rounded-full border border-white/10 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#F5F5F5]">
              {user?.name || 'Candidate'}
            </p>
            <p className="truncate text-xs text-[#999999]">{user?.email || ''}</p>
          </div>
        </NavLink>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#999999] transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </motion.button>
      </div>
    </div>
  );

  return (
    <div className="relative z-10 flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.08] bg-[#101010]/85 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-68 border-r border-white/[0.08] bg-[#101010] lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-[#999999] hover:bg-white/[0.06] hover:text-[#F5F5F5]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#080808]/80 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Logo size="sm" />
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-white/[0.08] bg-[#151515] p-2 text-[#F5F5F5]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
