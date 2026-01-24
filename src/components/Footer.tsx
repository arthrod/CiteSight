import React from 'react';
import { Link } from 'react-router-dom';
import { Github } from 'lucide-react';
import { isSelfHosted, getAppVersion } from '@/lib/buildMode';

const GITHUB_URL = "https://github.com/JaySmith502/cite-sight";

const Footer: React.FC = () => {
  if (isSelfHosted()) {
    return (
      <footer className="bg-gray-50 border-t border-gray-200 py-4 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
            <span>CiteSight v{getAppVersion()}</span>
            <span className="text-gray-300">|</span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">
              © 2025 CiteSight. All rights reserved.
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Legal citation validation tool for law professionals
            </p>
          </div>

          <div className="flex items-center space-x-4 text-sm">
            <Link
              to="/roadmap"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Roadmap
            </Link>
            <span className="text-gray-300">|</span>
            <a
              href="mailto:jay@10xvelocity.ai"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Contact Support
            </a>
            <span className="text-gray-300">|</span>
            <Link
              to="/privacy"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Privacy
            </Link>
            <span className="text-gray-300">|</span>
            <Link
              to="/cookies"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Cookies
            </Link>
            <span className="text-gray-300">|</span>
            <span className="text-gray-500">
              Beta Version - For Testing Purposes Only
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
