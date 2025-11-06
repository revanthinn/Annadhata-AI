import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { farm, weather } = await req.json();
    const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");

    if (!OPENROUTER_API_KEY) {
      throw new Error("OPENROUTER_API_KEY not configured");
    }

    // Fetch real weather from Open-Meteo if not provided; fallback to mock
    let weatherData = weather as
      | { temperature: number; rainfall: number; humidity: number; wind_speed: number }
      | null;
    if (!weatherData) {
      try {
        if (farm?.latitude != null && farm?.longitude != null) {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${farm.latitude}&longitude=${farm.longitude}&current_weather=true&hourly=relative_humidity_2m,precipitation&timezone=auto`;
          const wres = await fetch(url);
          const wjson = await wres.json();
          const current = wjson?.current_weather ?? {};
          const hourly = wjson?.hourly ?? {};
          let humidity: number | null = null;
          let rainfall: number | number[] | null = null;
          if (hourly.time && hourly.relative_humidity_2m) {
            const idx = hourly.time.indexOf(current.time);
            if (idx >= 0) humidity = hourly.relative_humidity_2m[idx];
          }
          if (hourly.time && hourly.precipitation) {
            const idx2 = hourly.time.indexOf(current.time);
            if (idx2 >= 0) rainfall = hourly.precipitation[idx2];
          }
          const ws = typeof current.windspeed === "number" ? current.windspeed : undefined;
          const temp = typeof current.temperature === "number" ? current.temperature : undefined;
          const hum = typeof humidity === "number" ? humidity : undefined;
          const rain = typeof rainfall === "number" ? rainfall : undefined;
          weatherData = {
            temperature: temp ?? 22 + Math.random() * 8,
            rainfall: rain ?? 50 + Math.random() * 100,
            humidity: hum ?? 60 + Math.random() * 20,
            wind_speed: ws ?? 3 + Math.random() * 5,
          };
        }
      } catch (_err) {
        // ignore and fallback to mock below
      }
      if (!weatherData) {
        weatherData = {
          temperature: 22 + Math.random() * 8,
          rainfall: 50 + Math.random() * 100,
          humidity: 60 + Math.random() * 20,
          wind_speed: 3 + Math.random() * 5,
        };
      }
    }

    // Build personalization context (profiles, recent predictions, weather trend)
    const supabaseUrl = Deno.env.get("SB_URL") ?? Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SB_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    let profile: any = null;
    if (farm?.user_id) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("id", farm.user_id)
        .single();
      profile = prof;
    }

    const { data: recentPreds } = await supabase
      .from("predictions")
      .select("yield_value, ai_summary, created_at")
      .eq("farm_id", farm.id)
      .order("created_at", { ascending: false })
      .limit(3);

    const { data: recentWeather } = await supabase
      .from("weather_data")
      .select("temperature, rainfall, humidity, wind_speed, fetched_at")
      .eq("farm_id", farm.id)
      .order("fetched_at", { ascending: false })
      .limit(10);

    function avg(values: number[]) {
      if (!values.length) return null;
      const s = values.reduce((a, b) => a + b, 0);
      return +(s / values.length).toFixed(2);
    }
    const trend = recentWeather && recentWeather.length > 0 ? {
      temperature_avg: avg(recentWeather.map(w => Number(w.temperature))),
      rainfall_avg: avg(recentWeather.map(w => Number(w.rainfall))),
      humidity_avg: avg(recentWeather.map(w => Number(w.humidity))),
      wind_speed_avg: avg(recentWeather.map(w => Number(w.wind_speed))),
    } : null;

    // Call Gemini AI for prediction with personalization
    const prompt = `You are an agronomy expert.
Farm owner: ${profile?.full_name ?? "Farmer"}
Farm details:
- Soil type: ${farm.soil_type}
- Area: ${farm.area} hectares
- Crop type: ${farm.crop_type || "unspecified"}
- Season: ${farm.season}
- Coordinates: (${farm.latitude}, ${farm.longitude})
Current weather near the farm:
- Temperature ${weatherData.temperature.toFixed(1)}°C
- Rainfall ${weatherData.rainfall.toFixed(1)}mm
- Humidity ${weatherData.humidity.toFixed(1)}%
- Wind speed ${weatherData.wind_speed.toFixed(1)} m/s
Recent context:
- Last predictions: ${JSON.stringify(recentPreds ?? [])}
- Weather trend averages (if any): ${JSON.stringify(trend ?? {})}

Return a JSON with personalized, actionable guidance in this EXACT format:
{
  "yield_value": <number>,
  "ai_summary": "<2-4 sentence personalized summary>",
  "fertilizer_advice": "<specific advice>",
  "irrigation_advice": "<specific advice>",
  "seed_advice": "<specific advice>",
  "weather_warnings": "<warnings or null>",
  "priority_actions": [
    {"title": "<action>", "impact": "low|medium|high", "effort": "low|medium|high"},
    {"title": "<action>", "impact": "low|medium|high", "effort": "low|medium|high"}
  ],
  "schedule": ["<week 1 task>", "<week 2 task>", "<week 3 task>", "<week 4 task>"],
  "yield_after_optimization": <number>
}`;

    // Call OpenRouter with timeout and robust parsing
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const model = Deno.env.get("OPENROUTER_MODEL") ?? "meta-llama/llama-4-scout:free";
    const siteUrl = Deno.env.get("APP_SITE_URL");
    const appTitle = Deno.env.get("APP_TITLE");
    const headers: Record<string, string> = {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    };
    if (siteUrl) headers["HTTP-Referer"] = siteUrl;
    if (appTitle) headers["X-Title"] = appTitle;

    const aiResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      throw new Error(`OpenRouter error ${aiResponse.status}: ${errText}`);
    }

    const aiData = await aiResponse.json();
    const rawContent = aiData?.choices?.[0]?.message?.content ?? "";
    const cleaned = rawContent
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    let result: any;
    try {
      result = JSON.parse(cleaned);
    } catch (_) {
      // Fallback: try to extract the first JSON object from the text
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start >= 0 && end > start) {
        const candidate = cleaned.slice(start, end + 1);
        result = JSON.parse(candidate);
      } else {
        throw new Error("AI response did not contain valid JSON");
      }
    }

    // Store prediction and optimization in database
    await supabase.from("weather_data").insert({
      farm_id: farm.id,
      ...weatherData,
    });

    await supabase.from("predictions").insert({
      farm_id: farm.id,
      yield_value: result.yield_value,
      ai_summary: result.ai_summary,
    });

    await supabase.from("optimizations").insert({
      farm_id: farm.id,
      fertilizer_advice: result.fertilizer_advice,
      irrigation_advice: result.irrigation_advice,
      seed_advice: result.seed_advice,
      weather_warnings: result.weather_warnings,
      priority_actions: result.priority_actions ?? null,
      schedule: result.schedule ?? null,
      yield_after_optimization: result.yield_after_optimization ?? null,
    });

    return new Response(
      JSON.stringify({
        prediction: { yield_value: result.yield_value, ai_summary: result.ai_summary },
        optimization: {
          fertilizer_advice: result.fertilizer_advice,
          irrigation_advice: result.irrigation_advice,
          seed_advice: result.seed_advice,
          weather_warnings: result.weather_warnings,
          priority_actions: result.priority_actions ?? [],
          schedule: result.schedule ?? [],
          yield_after_optimization: result.yield_after_optimization ?? null,
        },
        weather: weatherData,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
