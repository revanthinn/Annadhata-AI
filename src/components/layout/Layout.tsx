import { PropsWithChildren, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import MobileTabs from "./MobileTabs";
import { supabase } from "@/integrations/supabase/client";

const Layout = ({ children }: PropsWithChildren) => {
  const [isAuthed, setIsAuthed] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) setIsAuthed(!!session);
    })();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthed(!!session);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const location = useLocation();

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/40 to-[#8b5a2b]/18" />
          <div className="absolute -top-40 -left-32 h-80 w-80 rounded-full bg-gradient-to-br from-[#8b5a2b]/40 to-[#8b5a2b]/25 blur-3xl animate-blob-slow" />
          <div className="absolute top-40 -right-16 h-64 w-64 rounded-full bg-gradient-to-br from-white/50 to-[#8b5a2b]/25 blur-3xl animate-blob-med" />
          <div className="absolute inset-0 bg-grid-mask opacity-20" />
          <div className="absolute inset-0 bg-black/5 [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_100%)]" />
        </div>
      </div>

      {isAuthed && <Navbar />}

      <main className="pb-20 md:pb-0">
        {children}
      </main>

      {isAuthed && <MobileTabs />}
    </div>
  );
};

export default Layout;
