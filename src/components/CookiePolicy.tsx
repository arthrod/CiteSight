import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Header from './Header';
import Footer from './Footer';

const CookiePolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Helmet>
        <title>Cookie Policy - CiteSight | Legal Citation Validation</title>
        <meta name="description" content="CiteSight Cookie Policy. Learn about how we use cookies and similar technologies on our legal citation validation platform." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://citesight.com/cookies" />
        
        {/* Open Graph */}
        <meta property="og:title" content="Cookie Policy - CiteSight" />
        <meta property="og:description" content="Learn about how CiteSight uses cookies and similar technologies." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://citesight.com/cookies" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Cookie Policy - CiteSight" />
        <meta name="twitter:description" content="Learn about how CiteSight uses cookies and similar technologies." />
      </Helmet>
      <Header />
      <div className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
        <Card className="bg-white border-gray-200">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-gray-900">
              Cookie Policy
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent className="prose prose-gray max-w-none">
            <div className="space-y-6">
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  What Are Cookies
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Cookies are small text files that are placed on your computer or mobile device when you visit our website. 
                  They are widely used to make websites work more efficiently and provide information to website owners.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  How We Use Cookies
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  CiteSight uses cookies for the following purposes:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Authentication:</strong> To keep you logged in and maintain your session security</li>
                  <li><strong>Functionality:</strong> To remember your preferences and settings</li>
                  <li><strong>Analytics:</strong> To understand how you use our service and improve performance</li>
                  <li><strong>Security:</strong> To protect against fraud and unauthorized access</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Types of Cookies We Use
                </h2>
                
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                      Essential Cookies
                    </h3>
                    <p className="text-blue-800">
                      These cookies are necessary for the website to function properly. They enable core functionality 
                      such as security, network management, and accessibility. You cannot opt-out of these cookies.
                    </p>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      Functional Cookies
                    </h3>
                    <p className="text-green-800">
                      These cookies enable enhanced functionality and personalization, such as remembering your 
                      citation validation preferences and dashboard settings.
                    </p>
                  </div>

                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                      Analytics Cookies
                    </h3>
                    <p className="text-yellow-800">
                      These cookies help us understand how visitors interact with our website by collecting and 
                      reporting information anonymously. This helps us improve our service.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Third-Party Cookies
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We may use third-party services that set cookies on your device:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>CourtListener API:</strong> For citation validation services</li>
                  <li><strong>Analytics Services:</strong> For website performance monitoring</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Managing Your Cookie Preferences
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  You can control and manage cookies in several ways:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>Most web browsers allow you to control cookies through their settings</li>
                  <li>You can set your browser to refuse cookies or delete certain cookies</li>
                  <li>You can use browser extensions to manage cookie preferences</li>
                  <li>Please note that disabling cookies may affect the functionality of CiteSight</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Cookie Retention
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Different cookies have different retention periods:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-4">
                  <li><strong>Session Cookies:</strong> Deleted when you close your browser</li>
                  <li><strong>Persistent Cookies:</strong> Remain on your device for a set period or until manually deleted</li>
                  <li><strong>Authentication Cookies:</strong> Typically expire after 30 days of inactivity</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Legal Basis for Processing
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Our legal basis for processing personal data through cookies includes:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-4">
                  <li><strong>Consent:</strong> For non-essential cookies, we obtain your consent</li>
                  <li><strong>Legitimate Interest:</strong> For analytics and service improvement</li>
                  <li><strong>Contractual Necessity:</strong> For essential cookies required to provide our service</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Updates to This Policy
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  We may update this Cookie Policy from time to time to reflect changes in our practices or 
                  applicable laws. We will notify you of any material changes by posting the updated policy 
                  on our website with a new "Last updated" date.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Contact Us
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  If you have any questions about our use of cookies or this Cookie Policy, please contact us at:
                </p>
                <div className="bg-gray-100 p-4 rounded-lg mt-4">
                  <p className="text-gray-800">
                    <strong>Email:</strong> jay@10xvelocity.ai<br />
                    <strong>Subject:</strong> Cookie Policy Inquiry - CiteSight
                  </p>
                </div>
              </section>

              <section className="bg-yellow-50 p-6 rounded-lg border-l-4 border-yellow-400">
                <h2 className="text-xl font-semibold text-yellow-900 mb-3">
                  ⚠️ Beta Disclaimer
                </h2>
                <p className="text-yellow-800 leading-relaxed">
                  CiteSight is currently in beta testing. This Cookie Policy applies to the beta version 
                  and may be updated as we prepare for full release. Please review this policy regularly 
                  for any changes.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CookiePolicy;
