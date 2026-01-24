import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Scale, Code2, Menu, Rocket, Github, HelpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { isSelfHosted } from "@/lib/buildMode";

const GITHUB_URL = "https://github.com/JaySmith502/cite-sight";

const Header = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <header className="border-b border-border/50 bg-background/95 backdrop-blur-sm shadow-[var(--shadow-medium)] sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
          <div className="p-2 bg-primary/20 rounded-lg group-hover:bg-primary/30 transition-all duration-300 shadow-[var(--shadow-glow)]">
            <Scale className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">CiteSight</h1>
            <p className="text-xs text-muted-foreground hidden sm:block">Professional Citation Validation</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-4">
          {isSelfHosted() ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/help')} className="flex items-center gap-2 hover:bg-transparent hover:text-yellow-500">
                <HelpCircle className="h-4 w-4" />
                Help
              </Button>
              <Button variant="ghost" size="sm" asChild className="flex items-center gap-2 hover:bg-transparent hover:text-yellow-500">
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/roadmap')} className="flex items-center gap-2 hover:bg-transparent hover:text-yellow-500">
                <Rocket className="h-4 w-4" />
                Roadmap
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/nerds')} className="flex items-center gap-2 hover:bg-transparent hover:text-yellow-500">
                <Code2 className="h-4 w-4" />
                For the Nerds
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="hover:bg-transparent hover:text-yellow-500">
                Validate
              </Button>
            </>
          )}
        </nav>

        {/* Mobile Navigation */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <div className="flex flex-col gap-4 mt-6">
              {isSelfHosted() ? (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation('/help')}
                    className="justify-start flex items-center gap-2 hover:bg-transparent hover:text-yellow-500"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Help
                  </Button>
                  <Button
                    variant="ghost"
                    asChild
                    className="justify-start flex items-center gap-2 hover:bg-transparent hover:text-yellow-500"
                  >
                    <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" onClick={() => setIsOpen(false)}>
                      <Github className="h-4 w-4" />
                      GitHub
                    </a>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation('/roadmap')}
                    className="justify-start flex items-center gap-2 hover:bg-transparent hover:text-yellow-500"
                  >
                    <Rocket className="h-4 w-4" />
                    Roadmap
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation('/nerds')}
                    className="justify-start flex items-center gap-2 hover:bg-transparent hover:text-yellow-500"
                  >
                    <Code2 className="h-4 w-4" />
                    For the Nerds
                  </Button>
                  <Button variant="ghost" onClick={() => handleNavigation('/')} className="justify-start hover:bg-transparent hover:text-yellow-500">
                    Validate
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Header;