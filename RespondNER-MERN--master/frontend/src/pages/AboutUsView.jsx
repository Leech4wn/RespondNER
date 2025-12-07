import React from 'react';

const AboutUsView = () => {
  return (
    <div className="flex flex-col h-full bg-gray-100">
      {/* Title Bar */}
      <header className="py-2 w-full bg-red-800 flex-shrink-0">
        <h1 className="text-2xl text-center font-bold text-white">
          Meet the Team
        </h1>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-12 md:p-16">
          <div className="space-y-8 text-xl text-gray-800 text-justify">
            <p>
              We are a group of 4th year Computer Science students from the Polytechnic University of the Philippines with one shared purpose: to help improve disaster response through technology that understands how Filipinos communicate online.
            </p>
            <p>
              During disasters, people turn to social media to ask for help, share their location, and report urgent needs. These messages are often written in Taglish, blending Tagalog and English, along with slang, emojis, and abbreviations. Traditional systems struggle to understand this type of language, which creates delays in getting the right help to the right people.
            </p>
            <p>
              We built a system that uses Artificial Intelligence and Named Entity Recognition (NER) to process Taglish disaster-related posts. It identifies names, places, organizations, and emergency-related terms in real time, transforming unstructured content into clear, usable data for emergency teams.
            </p>
            <p>
              This project is designed to support responders, local government units, NGOs, and analysts by highlighting the most important information when it’s needed most. Our platform helps reduce information overload and brings structure to the chaos of social media during crises. We combined our skills and ideas to build a system that listens to real people in real time. What started as a university project became something we hope will make a difference.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AboutUsView;