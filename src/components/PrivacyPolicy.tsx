import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Header from './Header';
import Footer from './Footer';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Helmet>
        <title>Privacy Policy - CiteSight | Legal Citation Validation</title>
        <meta name="description" content="CiteSight Privacy Policy. Learn how we collect, use, and protect your information when using our legal citation validation service." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://citesight.com/privacy" />
        
        {/* Open Graph */}
        <meta property="og:title" content="Privacy Policy - CiteSight" />
        <meta property="og:description" content="Learn how CiteSight protects your privacy and handles your data." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://citesight.com/privacy" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Privacy Policy - CiteSight" />
        <meta name="twitter:description" content="Learn how CiteSight protects your privacy and handles your data." />
      </Helmet>
      <Header />
      <div className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
        <Card className="bg-white border-gray-200">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-gray-900">
              Privacy Policy
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent className="prose prose-gray max-w-none">
            <div className="space-y-6">
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Introduction
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  CiteSight ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy 
                  explains how we collect, use, disclose, and safeguard your information when you use our legal 
                  citation validation service. Please read this privacy policy carefully.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Information We Collect
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Personal Information
                    </h3>
                    <ul className="list-disc pl-6 space-y-1 text-gray-700">
                      <li>Name and email address (for account creation)</li>
                      <li>Law firm information (firm name, size, practice areas)</li>
                      <li>Communication preferences</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Usage Information
                    </h3>
                    <ul className="list-disc pl-6 space-y-1 text-gray-700">
                      <li>Legal citations you submit for validation</li>
                      <li>Validation results and reports generated</li>
                      <li>Usage patterns and frequency of service use</li>
                      <li>Device information and IP addresses</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Technical Information
                    </h3>
                    <ul className="list-disc pl-6 space-y-1 text-gray-700">
                      <li>Browser type and version</li>
                      <li>Operating system information</li>
                      <li>Cookies and similar tracking technologies</li>
                      <li>Log files and analytics data</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  How We Use Your Information
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We use the information we collect for the following purposes:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Service Delivery:</strong> To provide citation validation services and generate reports</li>
                  <li><strong>Account Management:</strong> To create and maintain your user account</li>
                  <li><strong>Communication:</strong> To send service updates, support responses, and important notices</li>
                  <li><strong>Improvement:</strong> To analyze usage patterns and improve our service quality</li>
                  <li><strong>Security:</strong> To protect against fraud, unauthorized access, and security threats</li>
                  <li><strong>Legal Compliance:</strong> To comply with applicable laws and regulations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Information Sharing and Disclosure
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We do not sell, trade, or rent your personal information to third parties. We may share your 
                  information only in the following circumstances:
                </p>
                
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                      Service Providers
                    </h3>
                    <p className="text-blue-800">
                      We work with trusted third-party service providers including CourtListener API (citation validation)
                      and SterlingPDF (PDF text extraction). These providers are bound by strict confidentiality agreements.
                    </p>
                  </div>

                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                      Legal Requirements
                    </h3>
                    <p className="text-yellow-800">
                      We may disclose information when required by law, court order, or to protect our rights, 
                      property, or safety, or that of our users or others.
                    </p>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      Business Transfers
                    </h3>
                    <p className="text-green-800">
                      In the event of a merger, acquisition, or sale of assets, user information may be transferred 
                      as part of the transaction, subject to the same privacy protections.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Data Security
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We implement industry-standard security measures to protect your information:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>Encryption of data in transit and at rest</li>
                  <li>Secure authentication and access controls</li>
                  <li>Regular security audits and monitoring</li>
                  <li>Compliance with SOC 2 and other security standards</li>
                  <li>Employee training on data protection practices</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Your Rights and Choices
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  You have the following rights regarding your personal information:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
                  <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
                  <li><strong>Deletion:</strong> Request deletion of your personal information (subject to legal requirements)</li>
                  <li><strong>Portability:</strong> Request transfer of your data to another service provider</li>
                  <li><strong>Opt-out:</strong> Unsubscribe from marketing communications at any time</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Data Retention
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  We retain your information for as long as necessary to provide our services and comply with 
                  legal obligations. Specifically:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-4">
                  <li>Account information: Until account deletion or 3 years after last activity</li>
                  <li>Citation validation history: 7 years for legal compliance</li>
                  <li>Usage analytics: Aggregated data retained indefinitely, personal identifiers removed after 2 years</li>
                  <li>Support communications: 3 years after resolution</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  International Data Transfers
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Your information may be processed and stored in the United States and other countries where 
                  our service providers operate. We ensure appropriate safeguards are in place for international 
                  data transfers, including standard contractual clauses and adequacy decisions.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Children's Privacy
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  CiteSight is not intended for use by individuals under the age of 18. We do not knowingly 
                  collect personal information from children under 18. If we become aware that we have collected 
                  such information, we will take steps to delete it promptly.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Changes to This Privacy Policy
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  We may update this Privacy Policy from time to time to reflect changes in our practices, 
                  technology, legal requirements, or other factors. We will notify you of material changes 
                  by email or through our service, and update the "Last updated" date at the top of this policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Contact Information
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  If you have questions about this Privacy Policy or our privacy practices, please contact us:
                </p>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <p className="text-gray-800">
                    <strong>Email:</strong> jay@10xvelocity.ai<br />
                    <strong>Subject:</strong> Privacy Policy Inquiry - CiteSight<br />
                    <strong>Response Time:</strong> We will respond within 30 days of receipt
                  </p>
                </div>
              </section>

              <section className="bg-red-50 p-6 rounded-lg border-l-4 border-red-400">
                <h2 className="text-xl font-semibold text-red-900 mb-3">
                  ⚠️ Beta Disclaimer
                </h2>
                <p className="text-red-800 leading-relaxed">
                  <strong>IMPORTANT:</strong> CiteSight is currently in beta testing phase. This service is 
                  provided for testing and evaluation purposes only. Do not use this service for actual legal 
                  work or rely on its results for legal decisions. All validation results should be independently 
                  verified. This Privacy Policy applies to the beta version and may be updated before full release.
                </p>
              </section>

              <section className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400">
                <h2 className="text-xl font-semibold text-blue-900 mb-3">
                  📋 Legal Professional Notice
                </h2>
                <p className="text-blue-800 leading-relaxed">
                  As legal professionals, you understand the importance of data confidentiality. While we implement 
                  robust security measures, please be mindful of client confidentiality rules when using our service. 
                  Consider whether citation validation requests might reveal confidential client information and 
                  take appropriate precautions.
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

export default PrivacyPolicy;
