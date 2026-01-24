import { Helmet } from "react-helmet-async";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { useNavigate } from "react-router-dom";
import { 
  Calendar,
  CheckCircle2,
  Clock,
  Zap,
  FileText,
  Brain,
  Shield,
  Smartphone,
  Globe,
  ArrowRight,
  Sparkles,
  Upload,
  Search,
  BarChart3,
  Users,
  Rocket
} from "lucide-react";

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'in-progress' | 'planned' | 'future';
  quarter: string;
  year: number;
  icon: React.ReactNode;
  features: string[];
  impact: 'high' | 'medium' | 'low';
}

const roadmapData: RoadmapItem[] = [
  {
    id: 'mvp',
    title: 'MVP Beta Launch',
    description: 'Core citation validation platform - free and open source for self-hosting',
    status: 'completed',
    quarter: 'Q3',
    year: 2025,
    icon: <Rocket className="h-5 w-5" />,
    features: [
      'Chat-style citation input',
      'CourtListener API integration',
      'Basic PDF reports',
      'User authentication (beta)',
      'Traffic light validation system',
      'Beta testing platform'
    ],
    impact: 'high'
  },
  {
    id: 'pdf-upload',
    title: 'PDF Document Upload',
    description: 'Direct PDF upload and processing with advanced text extraction',
    status: 'in-progress',
    quarter: 'Q4',
    year: 2025,
    icon: <Upload className="h-5 w-5" />,
    features: [
      'Drag & drop PDF upload',
      'OCR for scanned documents',
      'Smart text extraction',
      'Document preview',
      'Batch processing support'
    ],
    impact: 'high'
  },
  {
    id: 'advanced-analytics',
    title: 'Advanced Analytics Dashboard',
    description: 'Comprehensive analytics and insights for citation patterns',
    status: 'planned',
    quarter: 'Q1',
    year: 2026,
    icon: <BarChart3 className="h-5 w-5" />,
    features: [
      'Citation trend analysis',
      'Jurisdiction insights',
      'Error pattern detection',
      'Usage statistics',
      'Custom reporting'
    ],
    impact: 'medium'
  },
  {
    id: 'ai-suggestions',
    title: 'AI-Powered Citation Suggestions',
    description: 'Intelligent citation recommendations and auto-correction',
    status: 'planned',
    quarter: 'Q2',
    year: 2026,
    icon: <Brain className="h-5 w-5" />,
    features: [
      'Smart citation suggestions',
      'Auto-correction of common errors',
      'Context-aware recommendations',
      'Legal precedent matching',
      'Citation style standardization'
    ],
    impact: 'high'
  },
  {
    id: 'team-collaboration',
    title: 'Team Collaboration Tools',
    description: 'Multi-user workspaces and collaboration features',
    status: 'planned',
    quarter: 'Q3',
    year: 2026,
    icon: <Users className="h-5 w-5" />,
    features: [
      'Team workspaces',
      'Shared citation libraries',
      'Review and approval workflows',
      'Comment and annotation system',
      'Role-based permissions'
    ],
    impact: 'medium'
  },
  {
    id: 'mobile-app',
    title: 'Mobile Application',
    description: 'Native mobile apps for iOS and Android',
    status: 'future',
    quarter: 'Q4',
    year: 2026,
    icon: <Smartphone className="h-5 w-5" />,
    features: [
      'Native iOS app',
      'Native Android app',
      'Offline citation checking',
      'Camera-based text capture',
      'Push notifications'
    ],
    impact: 'medium'
  },
  {
    id: 'api-platform',
    title: 'Developer API Platform',
    description: 'Public API for third-party integrations',
    status: 'future',
    quarter: 'Q1',
    year: 2027,
    icon: <Globe className="h-5 w-5" />,
    features: [
      'RESTful API',
      'Webhook support',
      'SDK libraries',
      'API documentation',
      'Rate limiting and analytics'
    ],
    impact: 'low'
  }
];

const Roadmap = () => {
  const navigate = useNavigate();

  const handleCTAClick = () => {
    navigate('/');
  };

  const getStatusColor = (status: RoadmapItem['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'planned':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'future':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getStatusIcon = (status: RoadmapItem['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'in-progress':
        return <Zap className="h-4 w-4" />;
      case 'planned':
        return <Clock className="h-4 w-4" />;
      case 'future':
        return <Calendar className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const getImpactColor = (impact: RoadmapItem['impact']) => {
    switch (impact) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Product Roadmap - CiteSight | Legal Citation Validation</title>
        <meta name="description" content="Explore CiteSight's product roadmap. See what features we're building next, including PDF upload, AI-powered suggestions, team collaboration, and mobile apps." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://citesight.com/roadmap" />
        
        {/* Open Graph */}
        <meta property="og:title" content="Product Roadmap - CiteSight" />
        <meta property="og:description" content="See what's coming next for CiteSight's legal citation validation platform." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://citesight.com/roadmap" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Product Roadmap - CiteSight" />
        <meta name="twitter:description" content="See what's coming next for CiteSight's legal citation validation platform." />
      </Helmet>
      <Header />
      <div className="p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Rocket className="h-8 w-8 text-primary" />
              <h1 className="text-4xl font-bold text-gray-900">
                Product Roadmap
              </h1>
            </div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our journey to revolutionize legal citation validation. See what's coming next and help shape the future of CiteSight.
            </p>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-green-400 via-blue-400 to-gray-300"></div>
            
            <div className="space-y-8">
              {roadmapData.map((item, index) => (
                <div key={item.id} className="relative flex items-start gap-6">
                  {/* Timeline dot */}
                  <div className={`relative z-10 flex items-center justify-center w-16 h-16 rounded-full border-4 ${
                    item.status === 'completed' ? 'bg-green-500 border-green-200' :
                    item.status === 'in-progress' ? 'bg-blue-500 border-blue-200' :
                    item.status === 'planned' ? 'bg-amber-500 border-amber-200' :
                    'bg-gray-400 border-gray-200'
                  }`}>
                    <div className="text-white">
                      {item.icon}
                    </div>
                  </div>

                  {/* Content card */}
                  <Card className={`flex-1 p-6 transition-all duration-300 hover:shadow-lg bg-white border-gray-200 ${
                    item.status === 'in-progress' ? 'ring-2 ring-blue-200' : ''
                  }`}>
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                            <Badge className={`${getStatusColor(item.status)} flex items-center gap-1`}>
                              {getStatusIcon(item.status)}
                              {item.status.charAt(0).toUpperCase() + item.status.slice(1).replace('-', ' ')}
                            </Badge>
                          </div>
                          <p className="text-gray-600">{item.description}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <div className="text-sm font-medium text-gray-900">
                            {item.quarter} {item.year}
                          </div>
                          <Badge variant="outline" className={getImpactColor(item.impact)}>
                            {item.impact.charAt(0).toUpperCase() + item.impact.slice(1)} Impact
                          </Badge>
                        </div>
                      </div>

                      {/* Features */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Key Features:</h4>
                        <div className="grid md:grid-cols-2 gap-2">
                          {item.features.map((feature, featureIndex) => (
                            <div key={featureIndex} className="flex items-center gap-2 text-sm text-gray-600">
                              <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0"></div>
                              {feature}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Special highlight for current item */}
                      {item.status === 'in-progress' && (
                        <div className="bg-blue-100 border border-blue-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-blue-800">
                            <Sparkles className="h-4 w-4" />
                            <span className="font-medium">Currently in development!</span>
                          </div>
                          <p className="text-sm text-blue-700 mt-1">
                            This feature is actively being built and will be available soon.
                          </p>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <Card className="p-6 bg-gray-50 border-gray-200">
            <div className="grid md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {roadmapData.filter(item => item.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {roadmapData.filter(item => item.status === 'in-progress').length}
                </div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-amber-600">
                  {roadmapData.filter(item => item.status === 'planned').length}
                </div>
                <div className="text-sm text-gray-600">Planned</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">
                  {roadmapData.filter(item => item.status === 'future').length}
                </div>
                <div className="text-sm text-gray-600">Future</div>
              </div>
            </div>
          </Card>

          {/* Feedback section */}
          <Card className="p-6 text-center bg-purple-50 border-purple-200">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <Users className="h-6 w-6 text-purple-600" />
                <h3 className="text-xl font-bold text-purple-900">Help Shape Our Roadmap</h3>
              </div>
              <p className="text-purple-700 max-w-2xl mx-auto">
                Your feedback drives our development priorities. Have a feature request or suggestion? 
                We'd love to hear from you and incorporate your needs into our planning.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-100">
                  Request a Feature
                </Button>
                <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-100">
                  Join Beta Program
                </Button>
              </div>
            </div>
          </Card>

          {/* CTA */}
          <div className="text-center">
            <Button size="lg" className="gap-2" onClick={handleCTAClick}>
              Try CiteSight Now
              <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="text-sm text-gray-600 mt-2">
              Join us on the journey to better legal citation validation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Roadmap;
