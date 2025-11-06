import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sprout, PanelsTopLeft, PlusCircle, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300",
        active
          ? "bg-primary text-primary-foreground shadow"
          : "hover:bg-accent text-foreground/80"
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
};

const Navbar = () => {
  const navigate = useNavigate();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };
  return (
    <header className="hidden md:block sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="group inline-flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary grid place-items-center text-primary-foreground shadow">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="text-xl font-semibold tracking-tight group-hover:opacity-90 transition-opacity">Annadhata AI</span>
        </Link>
        <nav className="flex items-center gap-2">
          <NavItem to="/dashboard" icon={PanelsTopLeft} label="Dashboard" />
          <NavItem to="/farm-setup" icon={PlusCircle} label="Add Farm" />
          <Button variant="outline" onClick={handleLogout} className="ml-2">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
