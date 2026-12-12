
import { useLocation } from "react-router-dom";

// file : picture in public/bg
// fit  : "cover"   = fills the screen, edges may be cropped
//        "contain" = shows the WHOLE picture, empty space is filled with the blurred copy
// pos  : which part stays visible when cropped: "center", "top", "bottom", "left", "right"
const PAGES = {
  matches:       { file: "team2.jpg",    fit: "cover",   pos: "center" },
  students:      { file: "college1.jpg", fit: "contain", pos: "center" },
  users:         { file: "campus.jpg",   fit: "cover",   pos: "center" },
  skills:        { file: "creative.jpg", fit: "cover",   pos: "center" },
  bookings:      { file: "cal.jpg",      fit: "cover",   pos: "center" },
  connections:   { file: "student.jpg",  fit: "cover",   pos: "center" },
  chat:          { file: "chats.jpg",    fit: "cover",   pos: "center" },
  progress:      { file: "step.jpg",     fit: "cover",   pos: "center" },
  wallet:        { file: "reward.jpg",   fit: "cover",   pos: "center" },
  leaderboard:   { file: "lead.jpg",     fit: "cover",   pos: "center" },
  profile:       { file: "pro.jpg",      fit: "cover",   pos: "center" },
  admin:         { file: "admin.jpg",    fit: "cover",   pos: "center" },
  "admin-login": { file: "ad.jpg",       fit: "cover",   pos: "center" },
};

const DEFAULT = { file: "default.jpg", fit: "cover", pos: "center" };

export default function PageBackground() {
  const { pathname } = useLocation();
  if (pathname === "/login") return null; // login has its own picture

  const { file, fit, pos } = PAGES[pathname.split("/")[1] || ""] || DEFAULT;
  const url = `url('/bg/${file}')`;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-indigo-100">
      {/* blurred copy fills any empty space when fit = "contain" */}
      <div className="absolute inset-0 scale-110 blur-xl"
           style={{ backgroundImage: url, backgroundSize: "cover", backgroundPosition: "center" }} />
      {/* the real picture */}
      <div className="absolute inset-0"
           style={{ backgroundImage: url, backgroundSize: fit, backgroundPosition: pos, backgroundRepeat: "no-repeat" }} />
      {/* veil: stronger on phones so text stays readable, lighter on larger screens */}
      <div className="absolute inset-0 bg-white/50 md:bg-white/30" />
    </div>
  );
}