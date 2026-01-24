import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, XCircle, Scale, Zap, DollarSign, Shield } from "lucide-react";
import heroImage from "@/assets/citesight-hero.jpg";

interface LandingHeroProps {
  onGetStarted?: () => void;
  onLearnMore?: () => void;
}

const LandingHero = ({ onGetStarted, onLearnMore }: LandingHeroProps) => {
  return (
    <div className="relative overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="py-20 px-4 text-center relative bg-background">
        <div className="absolute inset-0 bg-background" />
        
        <div className="container mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-left">
              <Badge variant="secondary" className="mb-6 bg-primary/20 text-primary border-primary/30">
                Professional Legal Citation Validation
              </Badge>
              
              <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                Validate Legal Citations
                <span className="text-primary block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">95% Faster</span>
              </h1>
              
              <p className="text-xl text-muted-foreground mb-8">
                Professional citation validation for attorneys at small and medium firms. 
                Get instant verification using the CourtListener database at a fraction of enterprise costs.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button variant="hero" size="xl" onClick={onGetStarted}>
                  Start Validating Citations
                </Button>
                <Button variant="professional" size="xl" onClick={onLearnMore}>
                  See How It Works
                </Button>
              </div>

              <div className="text-sm text-muted-foreground">
                Free and open source • Self-hosted • Your API keys
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
              <img 
                src={heroImage} 
                alt="Professional legal citation validation interface"
                className="w-full rounded-2xl shadow-[var(--shadow-strong)] relative z-10 border border-primary/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Traffic Light Demo */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Simple Traffic Light Validation
            </h2>
            <p className="text-gray-600">
              Instantly understand your citation status with our clear visual system
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="p-6 text-center border-success/30 bg-success/10 hover:bg-success/15 transition-all duration-300 shadow-[var(--shadow-medium)] hover:shadow-[var(--shadow-strong)]">
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
              <h3 className="font-semibold text-success mb-2">Valid Citation</h3>
              <p className="text-sm text-gray-600">
                Citation found and verified. Case name matches perfectly.
              </p>
            </Card>
            
            <Card className="p-6 text-center border-primary/30 bg-primary/10 hover:bg-primary/15 transition-all duration-300 shadow-[var(--shadow-medium)] hover:shadow-[var(--shadow-glow)]">
              <AlertTriangle className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-primary mb-2">Needs Review</h3>
              <p className="text-sm text-gray-600">
                Citation found but discrepancies detected. Manual review recommended.
              </p>
            </Card>
            
            <Card className="p-6 text-center border-error/30 bg-error/10 hover:bg-error/15 transition-all duration-300 shadow-[var(--shadow-medium)] hover:shadow-[var(--shadow-strong)]">
              <XCircle className="h-12 w-12 text-error mx-auto mb-4" />
              <h3 className="font-semibold text-error mb-2">Invalid Citation</h3>
              <p className="text-sm text-gray-600">
                Citation not found or improperly formatted. Correction needed.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-16 px-4 relative bg-white">
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Small Firms Choose CiteSight
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center group">
              <div className="p-4 bg-primary/20 rounded-xl w-fit mx-auto mb-4 group-hover:bg-primary/30 transition-all duration-300 shadow-[var(--shadow-glow)] group-hover:scale-110">
                <DollarSign className="h-10 w-10 text-primary" />
              </div>
              <h3 className="font-semibold mb-2 text-gray-900 text-lg">100% Free</h3>
              <p className="text-sm text-gray-600">
                Free and open source vs $1000+ for enterprise solutions like Harvey.ai or CoCounsel
              </p>
            </div>
            
            <div className="text-center group">
              <div className="p-4 bg-primary/20 rounded-xl w-fit mx-auto mb-4 group-hover:bg-primary/30 transition-all duration-300 shadow-[var(--shadow-glow)] group-hover:scale-110">
                <Zap className="h-10 w-10 text-primary" />
              </div>
              <h3 className="font-semibold mb-2 text-gray-900 text-lg">Instant Results</h3>
              <p className="text-sm text-gray-600">
                Validate dozens of citations in seconds using the CourtListener API
              </p>
            </div>
            
            <div className="text-center group">
              <div className="p-4 bg-primary/20 rounded-xl w-fit mx-auto mb-4 group-hover:bg-primary/30 transition-all duration-300 shadow-[var(--shadow-glow)] group-hover:scale-110">
                <Shield className="h-10 w-10 text-primary" />
              </div>
              <h3 className="font-semibold mb-2 text-gray-900 text-lg">Professional Reports</h3>
              <p className="text-sm text-gray-600">
                Export detailed PDF reports to share with colleagues and clients
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 relative overflow-hidden bg-background">
        <div className="container mx-auto text-center relative z-10">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Validate Your Citations?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join attorneys who trust CiteSight for professional citation validation.
            Start validating your citations now.
          </p>
          
          <Button variant="hero" size="xl" onClick={onGetStarted} className="mb-4">
            Start Validating
          </Button>
          
          <div className="mt-4 text-sm text-muted-foreground">
            Professional citation validation • Instant results • PDF reports
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingHero;