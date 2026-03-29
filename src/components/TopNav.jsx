import { PawPrint } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Map", to: "/map" },
  { label: "Feed", to: "/feed" },
  { label: "SOS", to: "/sos", urgent: true },
];

function TopNav() {
  const location = useLocation();

  return (
    <header className="fixed inset-x-0 top-0 z-[1000] border-b border-stone-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-10">
        <NavLink to="/" className="flex items-center gap-3 text-primary">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light">
            <PawPrint className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl font-semibold tracking-tight">StreetGuard</span>
        </NavLink>

        <div className="flex items-center gap-8">
          <nav className="flex items-center gap-7">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-semibold ${
                    item.urgent ? "text-urgent" : isActive ? "text-primary" : "text-stone-600 hover:text-primary"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {(isActive || (item.to === "/" && location.pathname === "/")) && !item.urgent && (
                      <span className="absolute inset-x-0 -bottom-[15px] mx-auto h-1 w-8 rounded-full bg-primary" />
                    )}
                    {item.urgent && location.pathname === "/sos" && (
                      <span className="absolute inset-x-0 -bottom-[15px] mx-auto h-1 w-8 rounded-full bg-urgent" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <NavLink to="/report" className="primary-button px-5 py-2.5">
            Report a Dog
          </NavLink>
        </div>
      </div>
    </header>
  );
}

export default TopNav;
