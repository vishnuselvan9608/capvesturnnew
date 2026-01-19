import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Wallet,
  PieChart,
  BarChart3,
  TrendingUp,
  Home,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

const Navbar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({
    to,
    icon: Icon,
    label,
  }: {
    to: string;
    icon: React.ElementType;
    label: string;
  }) => (
    <Link
      to={to}
      className={`flex items-center gap-2 py-2 ${
        isActive(to)
          ? 'text-blue-600 font-medium'
          : 'text-gray-700 hover:text-blue-600'
      }`}
    >
      <Icon className="h-5 w-5" />
      <span>{label}</span>
    </Link>
  );

  const MobileTab = ({
    to,
    icon: Icon,
    label,
    active,
  }: {
    to: string;
    icon: React.ElementType;
    label: string;
    active: boolean;
  }) => (
    <Link
      to={to}
      className={`flex flex-col items-center text-xs ${
        active ? 'text-blue-600' : 'text-gray-500'
      }`}
    >
      <Icon className="h-6 w-6 mb-0.5" />
      {label}
    </Link>
  );

  return (
    <>
      {/* ================= DESKTOP NAVBAR ================= */}
      <nav className="bg-white shadow-lg sticky top-0 z-50 hidden md:block">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/dashboard">
              <Logo size="md" />
            </Link>

            <div className="flex items-center space-x-8">
              <NavItem to="/dashboard" icon={Home} label="Dashboard" />
              <NavItem to="/markets" icon={BarChart3} label="Markets" />
              <NavItem to="/intraday" icon={TrendingUp} label="Intraday" />
              <NavItem to="/portfolio" icon={PieChart} label="Portfolio" />
              <NavItem to="/wallet" icon={Wallet} label="Wallet" />
              <NavItem to="/profile" icon={User} label="Profile" />
            </div>
          </div>
        </div>
      </nav>

      {/* ================= MOBILE TOP NAVBAR ================= */}
      <nav className="bg-white shadow-lg sticky top-0 z-50 md:hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/dashboard">
              <Logo size="sm" />
            </Link>

            {/* Direct Profile Icon */}
            <Link
              to="/profile"
              className="text-gray-700 hover:text-blue-600"
            >
              <User size={24} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ================= MOBILE BOTTOM NAVBAR ================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50">
        <div className="flex justify-around py-2">
          <MobileTab to="/dashboard" icon={Home} label="Home" active={isActive('/dashboard')} />
          <MobileTab to="/markets" icon={BarChart3} label="Markets" active={isActive('/markets')} />
          <MobileTab to="/intraday" icon={TrendingUp} label="Intraday" active={isActive('/intraday')} />
          <MobileTab to="/portfolio" icon={PieChart} label="Portfolio" active={isActive('/portfolio')} />
          <MobileTab to="/wallet" icon={Wallet} label="Wallet" active={isActive('/wallet')} />
        </div>
      </nav>
    </>
  );
};

export default Navbar;
