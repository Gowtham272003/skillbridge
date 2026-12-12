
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
  { to: "/connections", label: "Connections", icon: Users },
  { to: "/chat", label: "Chat", icon: MessageCircle },
  { to: "/skills", label: "Skills", icon: BookOpen },
  { to: "/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // the Navbar exists only while logged in, so this is the right place to open the socket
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
      {/* NEW: phones scroll sideways (scrollbar hidden); laptops wrap with no scrollbar */}
      <div className="max-w-6xl mx-auto flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-3 overflow-x-auto lg:overflow-visible lg:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex items-center gap-2 mr-2 sm:mr-4 text-white font-extrabold text-xl shrink-0">
          <Zap className="w-6 h-6 text-yellow-300" />
          <span className="hidden sm:inline">SkillBridge</span>
        </div>

        {allLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            aria-label={label}
            className={({ isActive }) =>
              `shrink-0 flex items-center justify-center gap-1.5 w-10 h-10 lg:w-auto lg:h-auto lg:px-3 lg:py-1.5 rounded-full text-sm font-medium transition ${
                isActive
                  ? "bg-white text-indigo-700 shadow"
                  : "text-white/90 hover:bg-white/20"
              }`
            }
          >
            <Icon className="w-5 h-5 lg:w-4 lg:h-4" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}

        <div className="ml-auto shrink-0 flex items-center gap-2 sm:gap-3 pl-2">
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
            className="flex items-center justify-center gap-1.5 bg-white/90 text-indigo-700 w-10 h-10 lg:w-auto lg:h-auto lg:px-3 lg:py-1.5 rounded-full text-sm font-medium hover:bg-white hover:scale-105 transition cursor-pointer"
          >
            <LogOut className="w-5 h-5 lg:w-4 lg:h-4" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}