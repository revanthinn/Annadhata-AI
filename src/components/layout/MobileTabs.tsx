import { Link, useLocation } from "react-router-dom";
import { PanelsTopLeft, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const Tab = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={cn(
        "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl transition-all duration-300",
        active ? "text-primary bg-primary/10" : "text-foreground/70 hover:text-foreground"
      )}
    >
      <Icon className="w-5 h-5" />
      <span className="text-[11px] font-medium">{label}</span>
    </Link>
  );
};

const MobileTabs = () => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      <div className="mx-auto max-w-3xl px-4 pb-4">
        <div className="rounded-2xl border bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/70 shadow-[var(--shadow-elevated)]">
          <div className="grid grid-cols-2">
            <Tab to="/dashboard" icon={PanelsTopLeft} label="Dashboard" />
            <Tab to="/farm-setup" icon={PlusCircle} label="Add" />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MobileTabs;
