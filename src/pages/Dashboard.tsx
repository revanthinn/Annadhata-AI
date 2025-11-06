import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, Sprout, MapPin, TrendingUp, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";

interface Farm {
  id: string;
  name: string;
  area: number;
  soil_type: string;
  crop_type: string | null;
  latitude: number;
  longitude: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      }
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    setUser(session.user);
    await fetchFarms();
    setLoading(false);
  };

  const fetchFarms = async () => {
    const { data, error } = await supabase
      .from("farms")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load farms");
      return;
    }
    setFarms(data || []);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Failed to logout");
      return;
    }
    toast.success("Logged out");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent to-background">
      <main className="container mx-auto px-4 py-8">
        <div className="sm:hidden mb-4">
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Your Farms</h2>
          <p className="text-muted-foreground">
            Manage and optimize your agricultural operations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card
            className="border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors cursor-pointer group"
            onClick={() => navigate("/farm-setup")}
          >
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Plus className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Add New Farm</h3>
              <p className="text-sm text-muted-foreground text-center">
                Set up a new farm with AI-powered insights
              </p>
            </CardContent>
          </Card>

          {farms.map((farm) => (
            <Card
              key={farm.id}
              className="hover:shadow-[var(--shadow-elevated)] transition-shadow cursor-pointer"
              onClick={() => navigate(`/farm/${farm.id}`)}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-primary" />
                  {farm.name}
                </CardTitle>
                <CardDescription>
                  {farm.crop_type || "No crop selected"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {farm.latitude.toFixed(4)}, {farm.longitude.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Area: {farm.area} hectares
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Soil: {farm.soil_type}
                  </span>
                </div>
                <Button className="w-full mt-4" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Insights
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {farms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              You haven't added any farms yet. Get started by creating your first farm!
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
