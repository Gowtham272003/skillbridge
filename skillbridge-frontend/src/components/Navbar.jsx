import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Sparkles, BookOpen, CalendarCheck, Wallet, Trophy, UserCircle, ShieldCheck,
  LogOut, Zap, Search, TrendingUp, Users, MessageCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";
import { connectSocket, disconnectSocket } from "../api/socket";

const links = [
  { to: "/matches", label: "Matches", icon: Sparkles },
  { to: "/students", label: "Students", icon: Search },
  { to: "/connections", label: "Connect", icon: Users },
  { to: "/chat", label: "Chat", icon: MessageCircle },
  { to: "/skills", label: "Skills", icon: BookOpen },
  { to: "/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/leaderboard", label: "Ranks", icon: Trophy },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    connectSocket();
    return () => disconnectSocket();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const allLinks =
    user?.role === "ADMIN"
      ? [...links, { to: "/admin", label: "Admin", icon: ShieldCheck }]
      : links;

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 shadow-lg">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center px-2 sm:px-4 py-1.5 gap-x-2">
        {/* logo */}
        <div className="flex items-center gap-2 text-white font-extrabold text-lg sm:text-xl shrink-0 pl-1">
          <Zap className="w-6 h-6 text-yellow-300" />
          SkillBridge
        </div>

        {/* bell + name + logout: always on the first row, never clipped */}
        <div className="ml-auto lg:order-3 flex items-center gap-2 sm:gap-3 shrink-0">
          <NotificationBell />
          <span className="hidden md:flex items-center gap-2 text-white text-sm">
            <span className="w-8 h-8 rounded-full bg-white/25 flex items-center justify-center font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </span>
            {user?.name}
          </span>
          <button
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="flex items-center justify-center gap-1.5 bg-white/90 text-indigo-700 w-10 h-10 lg:w-auto lg:h-auto lg:px-3 lg:py-1.5 rounded-full text-sm font-medium cursor-pointer"
          >
            <LogOut className="w-5 h-5 lg:w-4 lg:h-4" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>

        {/* page links: second row on phones (scrolls sideways), same row on laptops */}
        <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 flex items-center gap-1 overflow-x-auto lg:overflow-visible lg:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-1 lg:pt-0">
          {allLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `shrink-0 flex flex-col lg:flex-row items-center justify-center gap-0.5 lg:gap-1.5 min-w-[60px] lg:min-w-0 px-2 py-1 lg:px-3 lg:py-1.5 rounded-xl lg:rounded-full text-[11px] lg:text-sm font-medium transition ${
                  isActive ? "bg-white text-indigo-700 shadow" : "text-white/90 hover:bg-white/20"
                }`
              }
            >
              <Icon className="w-5 h-5 lg:w-4 lg:h-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}