import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Cloud, Droplets, Wind, Sun, TrendingUp, Loader2, Sprout, Droplet, FlaskConical } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { gsap } from "gsap";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  Legend,
} from "recharts";

interface Farm {
  id: string;
  name: string;
  area: number;
  soil_type: string;
  crop_type: string | null;
  season: string;
  latitude: number;
  longitude: number;
}

interface Prediction {
  yield_value: number;
  ai_summary: string;
}

interface OptimizationAction {
  title: string;
  impact?: 'low' | 'medium' | 'high';
  effort?: 'low' | 'medium' | 'high';
}

interface Optimization {
  fertilizer_advice: string;
  irrigation_advice: string;
  seed_advice: string;
  weather_warnings: string | null;
  priority_actions?: OptimizationAction[];
  schedule?: string[];
  yield_after_optimization?: number | null;
}

interface WeatherData {
  temperature: number;
  rainfall: number;
  humidity: number;
  wind_speed: number;
}

const FarmDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [optimization, setOptimization] = useState<Optimization | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [predictionHistory, setPredictionHistory] = useState<{ label: string; value: number }[]>([]);
  const [weatherSeries, setWeatherSeries] = useState<{ label: string; rainfall: number; humidity: number }[]>([]);

  useEffect(() => {
    if (!loading) {
      const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power2.out" } });
      tl.from("[data-anim=header]", { y: 12, opacity: 0 })
        .from("[data-anim=prediction]", { y: 16, opacity: 0 }, "-=0.2")
        .from("[data-anim=weather]", { y: 16, opacity: 0 }, "-=0.3")
        .from("[data-anim=optimization]", { y: 16, opacity: 0 }, "-=0.3");
    }
  }, [loading, prediction, weather, optimization]);

  useEffect(() => {
    if (id) {
      fetchFarmData();
    }
  }, [id]);

  const fetchFarmData = async () => {
    try {
      // Fetch farm details
      const { data: farmData, error: farmError } = await supabase
        .from("farms")
        .select("*")
        .eq("id", id)
        .single();

      if (farmError) throw farmError;
      setFarm(farmData);

      // Fetch recent weather series (for charts)
      const { data: weatherHist } = await supabase
        .from("weather_data")
        .select("temperature, rainfall, humidity, wind_speed, created_at")
        .eq("farm_id", id)
        .order("created_at", { ascending: true })
        .limit(14);

      if (weatherHist && weatherHist.length > 0) {
        setWeatherSeries(
          weatherHist.map((w: any, idx: number) => ({
            label: `D${idx + 1}`,
            rainfall: w.rainfall ?? 0,
            humidity: w.humidity ?? 0,
          }))
        );
      }

      // Fetch prediction history for trend chart
      const { data: predHist } = await supabase
        .from("predictions")
        .select("yield_value, created_at")
        .eq("farm_id", id)
        .order("created_at", { ascending: true })
        .limit(8);

      if (predHist && predHist.length > 0) {
        setPredictionHistory(
          predHist.map((p: any, idx: number) => ({
            label: `S${idx + 1}`,
            value: p.yield_value ?? 0,
          }))
        );
      }

      // Fetch weather data
      const { data: weatherData } = await supabase
        .from("weather_data")
        .select("*")
        .eq("farm_id", id)
        .order("fetched_at", { ascending: false })
        .limit(1)
        .single();

      if (weatherData) {
        setWeather(weatherData);
      }

      // Fetch latest prediction
      const { data: predData } = await supabase
        .from("predictions")
        .select("yield_value, ai_summary")
        .eq("farm_id", id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (predData) {
        setPrediction(predData);
      }

      // Fetch optimization, tolerate missing JSON columns if migration not yet applied
      const { data: optData, error: optError } = await supabase
        .from("optimizations")
        .select("fertilizer_advice, irrigation_advice, seed_advice, weather_warnings, priority_actions, schedule, yield_after_optimization")
        .eq("farm_id", id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (optError) {
        const { data: optFallback } = await supabase
          .from("optimizations")
          .select("fertilizer_advice, irrigation_advice, seed_advice, weather_warnings, yield_after_optimization")
          .eq("farm_id", id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (optFallback) {
          setOptimization(optFallback as any);
        }
      } else if (optData) {
        setOptimization(optData as any);
      }

      // If no prediction exists, generate one
      if (!predData) {
        await generatePrediction(farmData);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to load farm data");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!farm) return;
    setRegenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("predict-yield", {
        body: { farm, weather },
      });
      if (error) throw error;
      if (data?.prediction) setPrediction(data.prediction);
      if (data?.optimization) setOptimization(data.optimization);
      if (data?.weather) setWeather(data.weather);
      toast.success("Insights regenerated");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to regenerate insights");
    } finally {
      setRegenerating(false);
    }
  };

  const generatePrediction = async (farmData: Farm) => {
    try {
      const { data, error } = await supabase.functions.invoke("predict-yield", {
        body: {
          farm: farmData,
          weather: weather,
        },
      });

      if (error) throw error;

      setPrediction(data.prediction);
      setOptimization(data.optimization);
      if (data.weather) {
        setWeather(data.weather);
      }
    } catch (error: any) {
      toast.error("Failed to generate prediction");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!farm) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent to-background py-8 overflow-x-hidden">
      <div className="container mx-auto px-4 max-w-6xl overflow-x-hidden">
        <div className="mb-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Button className="w-full sm:w-auto" variant="ghost" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <Button className="w-full sm:w-auto" onClick={handleRegenerate} disabled={regenerating} variant="outline">
            {regenerating ? "Regenerating..." : "Regenerate Insights"}
          </Button>
        </div>

        <div className="mb-6" data-anim="header">
          <h1 className="text-4xl font-bold mb-2">{farm.name}</h1>
          <p className="text-muted-foreground">
            {farm.area} hectares • {farm.soil_type} soil • {farm.crop_type || "No crop selected"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Yield Prediction Card */}
          <Card className="lg:col-span-2 shadow-[var(--shadow-elevated)] min-w-0" data-anim="prediction">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Yield Prediction
              </CardTitle>
              <CardDescription>AI-powered yield estimation</CardDescription>
            </CardHeader>
            <CardContent>
              {prediction ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-xl border">
                      <div className="text-sm text-muted-foreground mb-1">Expected Yield</div>
                      <div className="text-4xl font-bold text-primary">
                        {prediction.yield_value.toFixed(2)} <span className="text-xl">tons/ha</span>
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        Soil: {farm.soil_type} • Temp: {weather?.temperature ?? "-"}°C • Humidity: {weather?.humidity ?? "-"}% • Rainfall: {weather?.rainfall ?? "-"}mm
                      </div>
                    </div>
                    <div className="p-6 rounded-xl border flex items-center justify-center">
                      {/* Radial Gauge */}
                      <div className="relative w-36 h-36 sm:w-40 sm:h-40">
                        {(() => {
                          const before = prediction.yield_value;
                          const after = optimization?.yield_after_optimization ?? prediction.yield_value;
                          const pct = after > 0 ? Math.min(100, Math.max(0, Math.round((before / after) * 100))) : 0;
                          const radius = 70;
                          const circ = 2 * Math.PI * radius;
                          const dash = (pct / 100) * circ;
                          return (
                            <svg viewBox="0 0 160 160" className="w-full h-full">
                              <circle cx="80" cy="80" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="12" />
                              <circle
                                cx="80"
                                cy="80"
                                r={radius}
                                fill="none"
                                stroke="hsl(var(--primary))"
                                strokeWidth="12"
                                strokeLinecap="round"
                                strokeDasharray={`${dash} ${circ - dash}`}
                                transform="rotate(-90 80 80)"
                              />
                              <text x="80" y="80" textAnchor="middle" dominantBaseline="central" className="fill-foreground text-xl font-semibold">
                                {pct}%
                              </text>
                              <text x="80" y="100" textAnchor="middle" className="fill-muted-foreground text-xs">
                                Yield potential
                              </text>
                            </svg>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border">
                      <div className="text-sm font-medium mb-2">Historical Yield Trend</div>
                      <div className="h-28">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={predictionHistory} margin={{ left: 0, right: 0, top: 5, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <RechartsTooltip />
                            <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                  <div className="prose prose-sm max-w-none text-foreground">
                    <ReactMarkdown>{prediction.ai_summary}</ReactMarkdown>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Generating prediction...
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weather Card */}
          <Card className="shadow-[var(--shadow-elevated)] min-w-0" data-anim="weather">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-primary" />
                Weather Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weather ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3">
                    <div className="rounded-xl p-4 bg-yellow-50/60 border flex items-center justify-between min-h-[72px]">
                      <div className="flex items-center gap-2 text-foreground">
                        <Sun className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm">Temp</span>
                      </div>
                      <div className="text-right leading-tight">
                        <div className="text-2xl font-semibold tracking-tight">
                          {weather.temperature}
                          <span className="text-sm font-medium ml-1 align-top">°C</span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl p-4 bg-blue-50/60 border flex items-center justify-between min-h-[72px]">
                      <div className="flex items-center gap-2 text-foreground">
                        <Droplets className="w-4 h-4 text-blue-500" />
                        <span className="text-sm">Rainfall</span>
                      </div>
                      <div className="text-right leading-tight">
                        <div className="text-2xl font-semibold tracking-tight">
                          {weather.rainfall}
                          <span className="text-sm font-medium ml-1 align-top">mm</span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl p-4 bg-sky-50/60 border flex items-center justify-between min-h-[72px]">
                      <div className="flex items-center gap-2 text-foreground">
                        <Cloud className="w-4 h-4 text-sky-500" />
                        <span className="text-sm">Humidity</span>
                      </div>
                      <div className="text-right leading-tight">
                        <div className="text-2xl font-semibold tracking-tight">
                          {weather.humidity}
                          <span className="text-sm font-medium ml-1 align-top">%</span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl p-4 bg-emerald-50/60 border flex items-center justify-between min-h-[72px]">
                      <div className="flex items-center gap-2 text-foreground">
                        <Wind className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm">Wind</span>
                      </div>
                      <div className="text-right leading-tight">
                        <div className="text-2xl font-semibold tracking-tight">
                          {weather.wind_speed}
                          <span className="text-sm font-medium ml-1 align-top">km/h</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No weather data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Optimization Recommendations */}
          {optimization && (
            <Card className="lg:col-span-3 shadow-[var(--shadow-elevated)] min-w-0" data-anim="optimization">
              <CardHeader>
                <CardTitle>Optimization Recommendations</CardTitle>
                <CardDescription>AI-generated farming advice</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold text-primary mb-2">Fertilizer</h4>
                    <div className="text-sm text-muted-foreground prose flex items-start gap-2">
                      <FlaskConical className="w-4 h-4 text-primary/80 mt-1" />
                      <ReactMarkdown>{optimization.fertilizer_advice}</ReactMarkdown>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-primary mb-2">Irrigation</h4>
                    <div className="text-sm text-muted-foreground prose flex items-start gap-2">
                      <Droplet className="w-4 h-4 text-primary/80 mt-1" />
                      <ReactMarkdown>{optimization.irrigation_advice}</ReactMarkdown>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-primary mb-2">Seeds</h4>
                    <div className="text-sm text-muted-foreground prose flex items-start gap-2">
                      <Sprout className="w-4 h-4 text-primary/80 mt-1" />
                      <ReactMarkdown>{optimization.seed_advice}</ReactMarkdown>
                    </div>
                  </div>
                </div>

                {typeof optimization.yield_after_optimization === 'number' && (
                  <div className="mt-6 p-4 rounded-lg bg-primary/5 border">
                    <div className="text-sm text-muted-foreground mb-1">Estimated Yield After Optimization</div>
                    <div className="text-2xl font-semibold text-primary">
                      {optimization.yield_after_optimization.toFixed(2)} <span className="text-base">tons/hectare</span>
                    </div>
                  </div>
                )}

                {/* Before vs After Comparison */}
                <div className="mt-6">
                  <div className="text-sm font-medium mb-2">Yield Comparison</div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[{
                          name: 'Yield',
                          Before: prediction?.yield_value ?? 0,
                          After: optimization?.yield_after_optimization ?? (prediction?.yield_value ?? 0),
                        }]}
                        margin={{ left: 8, right: 8, top: 10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <RechartsTooltip />
                        <Legend />
                        <Bar dataKey="Before" fill="#94a3b8" radius={[6,6,0,0]} />
                        <Bar dataKey="After" fill="hsl(var(--primary))" radius={[6,6,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {optimization.priority_actions && optimization.priority_actions.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-2">Priority Actions</h4>
                    <ul className="space-y-3">
                      {optimization.priority_actions.map((act, idx) => {
                        const impactColor = act.impact === 'high' ? 'bg-red-100 text-red-700' : act.impact === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
                        const effortColor = act.effort === 'high' ? 'bg-purple-100 text-purple-700' : act.effort === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700';
                        const progress = act.impact === 'high' ? 30 : act.impact === 'medium' ? 20 : 10;
                        return (
                          <li key={idx} className="text-sm text-foreground">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-medium">{act.title}</span>
                              {act.impact && <span className={`px-2 py-0.5 rounded-full text-xs ${impactColor}`}>Impact: {act.impact}</span>}
                              {act.effort && <span className={`px-2 py-0.5 rounded-full text-xs ${effortColor}`}>Effort: {act.effort}</span>}
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary/70" style={{ width: `${progress}%` }} />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {optimization.schedule && optimization.schedule.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-2">Next 4 Weeks Schedule</h4>
                    <div className="relative">
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border hidden md:block" />
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        {optimization.schedule.map((item, idx) => (
                          <div key={idx} className="p-4 rounded-lg border bg-card/60 relative group transition hover:shadow-md">
                            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-2">
                              <span className="inline-flex h-2 w-2 rounded-full bg-primary/70" />
                              Week {idx + 1}
                            </div>
                            <div className="text-sm text-foreground">{item}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {optimization.weather_warnings && (
                  <div className="mt-6 p-4 bg-destructive/10 rounded-lg">
                    <h4 className="font-semibold text-destructive mb-2">⚠️ Weather Warnings</h4>
                    <p className="text-sm text-destructive">{optimization.weather_warnings}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default FarmDetail;
