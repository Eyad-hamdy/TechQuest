import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Activity, 
  Brain, 
  Heart, 
  Shield, 
  TrendingUp, 
  Users,
  CheckCircle2,
  ArrowRight,
  Stethoscope,
  BarChart3
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
              HealthGuard AI
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild data-testid="button-login">
              <a href="/api/login">Sign In</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Activity className="h-4 w-4" />
              <span className="text-sm font-medium">Aligned with UN SDG-3</span>
            </div>
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6"
              style={{ fontFamily: 'var(--font-display)' }}
              data-testid="text-hero-title"
            >
              AI-Powered Health Monitoring for Everyone
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Track 70+ symptoms, analyze 30+ diseases, and receive personalized health 
              recommendations powered by advanced AI algorithms.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild data-testid="button-get-started">
                <a href="/api/login" className="gap-2">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" data-testid="button-learn-more">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Comprehensive Health Monitoring
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to understand and improve your health, all in one place.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover-elevate">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Stethoscope className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>70+ Symptom Tracking</CardTitle>
                <CardDescription>
                  Comprehensive tracking across 9 categories including general, respiratory, 
                  cardiac, digestive, neurological, and more.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>AI Risk Prediction</CardTitle>
                <CardDescription>
                  Advanced machine learning algorithms analyze your symptoms and lifestyle 
                  to predict disease risks with explanations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>30+ Disease Analysis</CardTitle>
                <CardDescription>
                  Risk assessment for chronic, respiratory, digestive, neurological, 
                  skin, and hormonal conditions.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Trend Analysis</CardTitle>
                <CardDescription>
                  Track how your symptoms change over time with beautiful charts 
                  and visualizations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Health Score</CardTitle>
                <CardDescription>
                  Get an overall health score (0-100) based on your symptoms, lifestyle, 
                  and risk factors.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Smart Recommendations</CardTitle>
                <CardDescription>
                  Personalized health recommendations based on your unique profile 
                  and symptom patterns.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                70+
              </div>
              <div className="text-muted-foreground">Symptoms Tracked</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                30+
              </div>
              <div className="text-muted-foreground">Diseases Analyzed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                9
              </div>
              <div className="text-muted-foreground">Body Systems</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                24/7
              </div>
              <div className="text-muted-foreground">Health Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* SDG-3 Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardContent className="p-8 md:p-12">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="flex-shrink-0">
                    <div className="h-24 w-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <Users className="h-12 w-12 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                  <div>
                    <h3 
                      className="text-2xl md:text-3xl font-bold mb-4"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Supporting UN SDG-3: Good Health and Well-being
                    </h3>
                    <p className="text-muted-foreground text-lg">
                      HealthGuard AI Plus is designed to promote health awareness and enable 
                      early detection of potential health issues. By making AI-powered health 
                      monitoring accessible to everyone, we contribute to the global goal of 
                      ensuring healthy lives and promoting well-being for all.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Start Monitoring Your Health Today
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of users who are taking control of their health with 
            AI-powered insights and recommendations.
          </p>
          <Button size="lg" asChild data-testid="button-cta-signup">
            <a href="/api/login" className="gap-2">
              Create Free Account
              <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-medium">HealthGuard AI Plus</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Empowering health decisions through AI. Not a substitute for professional medical advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
