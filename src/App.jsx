import { useState, useCallback, useEffect } from 'react';
import { ISSMap } from './components/ISSMap';
import { NewsDashboard } from './components/NewsDashboard';
import { AIChatbot } from './components/AIChatbot';
import { ISSSpeedChart, NewsCategoryChart } from './components/Charts';
import { ThemeToggle } from './components/ThemeToggle';
import { Rocket } from 'lucide-react';

export default function App() {
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [newsCategories, setNewsCategories] = useState({});

  const handleSpeedUpdate = useCallback((speed) => {
    setCurrentSpeed(speed);
    setSpeedHistory(prev => {
      const now = new Date();
      const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
      const newHistory = [...prev, { time: timeStr, speed: Math.round(speed) }];
      return newHistory.slice(-30); // Keep last 30 points
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Rocket className="text-blue-600 dark:text-blue-400" size={28} />
              <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                ISS Orbit & News
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-sm font-medium px-4 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300">
                Speed: {Math.round(currentSpeed).toLocaleString()} km/h
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Map & Charts */}
          <div className="lg:col-span-2 space-y-8">
            <ISSMap onSpeedUpdate={handleSpeedUpdate} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <ISSSpeedChart speedHistory={speedHistory} />
              <NewsCategoryChart categories={newsCategories} />
            </div>
          </div>

          {/* Right Column: News & AI */}
          <div className="space-y-8 flex flex-col">
            <div className="h-[500px]">
              <NewsDashboard onCategoryUpdate={setNewsCategories} />
            </div>
            <AIChatbot issSpeed={currentSpeed} newsCategories={newsCategories} />
          </div>

        </div>
      </main>
      
      <footer className="border-t border-slate-200 dark:border-slate-800 mt-12 py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
        <p>Built with React, Vite, and Tailwind CSS. Data from Open Notify and NewsAPI.</p>
      </footer>
    </div>
  );
}
