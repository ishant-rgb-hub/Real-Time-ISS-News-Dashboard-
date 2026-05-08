const NEWS_CACHE_KEY = 'news_cache';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes in milliseconds

export async function fetchNews() {
  try {
    // Check cache first
    const cachedData = localStorage.getItem(NEWS_CACHE_KEY);
    if (cachedData) {
      const { timestamp, articles } = JSON.parse(cachedData);
      if (Date.now() - timestamp < CACHE_DURATION) {
        return articles;
      }
    }

    const apiKey = import.meta.env.VITE_NEWS_API_KEY;
    // Using space news as default since this is an ISS dashboard
    const url = `https://newsapi.org/v2/everything?q=space OR NASA OR ISS&pageSize=10&apiKey=${apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Default fallback if api key is missing or invalid
    if (data.status === 'error') {
      console.warn("News API error:", data.message);
      return getMockNews();
    }
    
    const articles = data.articles || [];
    
    // Save to cache
    localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      articles
    }));
    
    return articles;
  } catch (error) {
    console.error("Error fetching news:", error);
    return getMockNews(); // Fallback to mock data for demo purposes if API fails
  }
}

export async function askAI(messages) {
  try {
    const response = await fetch(
      "https://router.huggingface.co/v1/chat/completions",
      {
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_AI_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          model: "mistralai/Mistral-7B-Instruct-v0.2",
          messages: messages,
          max_tokens: 150,
        }),
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    return result.choices[0].message.content;
  } catch (error) {
    console.error("Error querying AI:", error);
    return "I'm sorry, I'm having trouble connecting to my brain right now. Please try again later.";
  }
}

// Fallback data in case the NewsAPI fails (e.g., missing API key)
function getMockNews() {
  return Array(10).fill(null).map((_, i) => ({
    title: `Mock Space News Article ${i + 1}`,
    description: "This is a placeholder article because the News API key is missing or the request failed. Please check your .env file.",
    url: "#",
    urlToImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    source: { name: "Mock Space Network" },
    publishedAt: new Date().toISOString(),
  }));
}
