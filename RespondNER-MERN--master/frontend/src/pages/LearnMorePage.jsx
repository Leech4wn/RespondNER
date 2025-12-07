import React from 'react';
import { Link } from 'react-router-dom';

const LearnMorePage = () => {
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-24 flex items-center">
          <Link to="/" className="flex items-center text-gray-700 hover:text-red-600 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Login
          </Link>
          <div className="flex-grow flex justify-center">
            <img src="/assets/respondnerlogo.png" alt="Logo" className="h-20" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-16 px-6">
        <div className="max-w-4xl mx-auto space-y-12 text-gray-700 text-xl leading-relaxed">
          
          {/* Main Title Banner */}
          <div className="p-8 bg-gradient-to-r from-red-700 to-red-900 rounded-lg text-white">
            <h1 className="text-5xl font-bold">
              How does RespondNER Work?
            </h1>
          </div>
          
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              AI-powered support that transforms Taglish posts into rescue-ready data.
            </h2>
            <p>
              In disaster situations, people often take to social media to ask for help, report their location, or share what they urgently need. These posts are usually written in Taglish—a mix of Tagalog and English—and are often full of informal language, slang, emojis, and abbreviations. While these messages are rich with critical information, traditional systems struggle to process them.
            </p>
          </div>
          
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Our platform bridges that gap.
            </h2>
            <p>
              It uses <span className="font-bold">Named Entity Recognition (NER)</span> and <span className="font-bold">Natural Language Processing (NLP)</span> to analyze unstructured Taglish social media posts and extract meaningful data. The system identifies key people, locations, organizations, and emergency-related terms from real-time posts—helping response teams understand who needs help, where they are, and what kind of assistance they need.
            </p>
            <p className="mt-6">
              Unlike generic tools, this system is built with the Filipino context in mind. It understands Taglish, local expressions, and the way Filipinos naturally communicate online during crises. This makes it highly accurate in identifying relevant information, even from emotionally written or informal posts.
            </p>
          </div>

          {/* Technology Assist Section */}
          <div className="bg-gray-200 p-8 rounded-lg">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1 space-y-5">
                <h3 className="text-3xl font-bold text-gray-900">
                  With this technology, we aim to assist:
                </h3>
                <ul className="list-disc list-inside space-y-2">
                  <li>Disaster response teams looking for accurate field data</li>
                  <li>Government agencies and LGUs managing resources and relief</li>
                  <li>NGOs and community responders who need real-time updates</li>
                  <li>Researchers and analysts tracking social media impact</li>
                </ul>
              </div>
              <div className="w-full md:w-1/3">
                <img 
                  src="/assets/opscenter1.png" 
                  alt="Operations Center" 
                  className="rounded-lg shadow-lg w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
          
          <div>
            <p>
              The system filters out the noise and highlights what matters—turning overwhelming timelines into structured, actionable insights. It reduces response time and helps make better decisions when every second counts.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LearnMorePage;