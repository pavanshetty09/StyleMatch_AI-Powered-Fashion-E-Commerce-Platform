import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatAssistant from '../components/ChatAssistant';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f6]">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <ChatAssistant />
    </div>
  );
}
