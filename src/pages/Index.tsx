import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout, TrendingUp, Cloud, ImageIcon, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: TrendingUp,
      title: "AI Yield Prediction",
      description: "Get accurate crop yield predictions powered by Google Gemini AI using your farm's unique data.",
    },
    {
      icon: Cloud,
      title: "Real-time Weather Integration",
      description: "Automatic weather data fetching to provide contextual insights and recommendations.",
    },
    {
      icon: ImageIcon,
      title: "Pest Detection",
      description: "Upload crop images for instant AI-powered pest and disease analysis with remediation advice.",
    },
    {
      icon: CheckCircle2,
      title: "Smart Optimization",
      description: "Receive personalized recommendations for fertilizers, irrigation, and seed selection.",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/40 to-[#8b5a2b]/18" />
        <div className="absolute -top-40 -left-32 h-80 w-80 rounded-full bg-gradient-to-br from-[#8b5a2b]/40 to-[#8b5a2b]/25 blur-3xl animate-blob-slow" />
        <div className="absolute top-40 -right-16 h-64 w-64 rounded-full bg-gradient-to-br from-white/50 to-[#8b5a2b]/25 blur-3xl animate-blob-med" />
        <div className="absolute inset-0 bg-grid-mask opacity-20" />
        <div className="absolute inset-0 bg-black/5 [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_100%)]" />
        <div className="absolute inset-0 noise-overlay opacity-[0.06]" />
      </div>
      <div className="relative z-10">
      {/* Hero Section */}
      <motion.section
        className="container mx-auto px-4 py-20 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary flex items-center justify-center shadow-[var(--shadow-elevated)]">
            <Sprout className="w-12 h-12 text-primary-foreground" />
          </div>
        </div>
        <h1 className="font-hero text-5xl md:text-6xl font-bold mb-2 bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
          Annadhata AI
        </h1>
        <p className="font-subhead text-lg md:text-xl text-foreground mb-4">Kisan ka Barosa, Ab AI ke Saath.</p>
        <p className="text-l text-muted-foreground mb-8 max-w-2xl mx-auto">
          Maximize your crop yields with AI-powered predictions and optimization insights.
          Powered by Google Gemini for intelligent agricultural decision-making.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="bg-gradient-to-r from-primary to-primary-hover hover:opacity-90 transition-opacity text-lg px-8"
            onClick={() => navigate("/auth")}
          >
            Get Started
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="text-lg px-8"
            onClick={() => navigate("/auth")}
          >
            Sign In
          </Button>
        </div>
      </motion.section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Powerful Features for Modern Farming</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Card className="shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="max-w-4xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="shadow-[var(--shadow-soft)]">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                    1
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Create Your Farm Profile</h3>
                    <p className="text-muted-foreground">
                      Set up your farm with details like area, soil type, and crop selection. Pin your location on an interactive map.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          >
            <Card className="shadow-[var(--shadow-soft)]">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                    2
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Get AI-Powered Insights</h3>
                    <p className="text-muted-foreground">
                      Receive instant yield predictions and optimization recommendations based on weather, soil, and crop data analyzed by Gemini AI.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.16 }}
          >
            <Card className="shadow-[var(--shadow-soft)]">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                    3
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Monitor & Optimize</h3>
                    <p className="text-muted-foreground">
                      Upload crop images for pest detection, track weather updates, and implement AI-recommended improvements for maximum yield.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-primary/10 to-secondary/10 shadow-[var(--shadow-elevated)]">
            <CardContent className="pt-8 pb-8">
              <h2 className="text-3xl font-bold mb-4">Ready to Optimize Your Crops?</h2>
              <p className="text-muted-foreground mb-6">
                Join farmers worldwide who are increasing yields with AI-powered insights.
              </p>
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-primary-hover hover:opacity-90 transition-opacity"
                onClick={() => navigate("/auth")}
              >
                Start Free Today
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </section>
      </div>
    </div>
  );
};

export default Index;
