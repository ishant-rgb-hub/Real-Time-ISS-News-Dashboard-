import { useState, useEffect } from 'react';
import { fetchNews } from '../utils/api';
import { Skeleton } from './Skeleton';
import { Search, ExternalLink } from 'lucide-react';

export function NewsDashboard({ onCategoryUpdate }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      const news = await fetchNews();
      setArticles(news);
      
      // Calculate categories for the chart
      if (onCategoryUpdate) {
        const categories = {};
        news.forEach(article => {
          const source = article.source.name || 'Unknown';
          categories[source] = (categories[source] || 0) + 1;
        });
        onCategoryUpdate(categories);
      }
      
      setLoading(false);
    };
    loadNews();
  }, [onCategoryUpdate]);

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          article.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'All' || article.source.name === filter;
    return matchesSearch && matchesFilter;
  });

  const uniqueSources = ['All', ...new Set(articles.map(a => a.source.name).filter(Boolean))];

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 h-full flex flex-col">
      <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">Space News Dashboard</h2>
      
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 transition-shadow"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
        >
          {uniqueSources.map(source => (
            <option key={source} value={source}>{source}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
        {loading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="flex gap-4 p-4 border border-slate-100 dark:border-slate-700 rounded-lg">
              <Skeleton className="w-24 h-24 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))
        ) : filteredArticles.length > 0 ? (
          filteredArticles.map((article, idx) => (
            <div key={idx} className="group flex flex-col sm:flex-row gap-4 p-4 border border-slate-100 dark:border-slate-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-700 transition-colors bg-slate-50 dark:bg-slate-800/50">
              {article.urlToImage && (
                <img 
                  src={article.urlToImage} 
                  alt={article.title} 
                  className="w-full sm:w-32 h-32 object-cover rounded-md flex-shrink-0"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <div className="flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-semibold px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full">
                    {article.source.name}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 mb-4 line-clamp-2 flex-1">
                  {article.description}
                </p>
                <a 
                  href={article.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline mt-auto w-fit"
                >
                  Read More <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-slate-500 dark:text-slate-400">
            No articles found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
