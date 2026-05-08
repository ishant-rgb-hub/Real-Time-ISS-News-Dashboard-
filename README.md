# Real-Time ISS & News Dashboard

A professional React-based dashboard built with Vite, Tailwind CSS, Leaflet, and Recharts.

## 🚀 Getting Started

1. **Environment Setup**:
   Create a `.env` file in the root directory (one has been created for you):
   ```env
   VITE_AI_TOKEN=hf_...
   VITE_NEWS_API_KEY=your_news_api_key
   ```

2. **Installation**:
   ```bash
   npm install
   ```

3. **Development**:
   ```bash
   npm run dev
   ```

## 🛠 Features

### 🌍 ISS Tracker
- **Real-time Tracking**: Fetches ISS coordinates every 15 seconds.
- **Interactive Map**: Uses Leaflet.js with a custom ISS marker and a polyline path showing the last 15 positions.
- **Speed Calculation**: Implements the Haversine formula to calculate real-time speed in km/h based on coordinate displacement.
- **Reverse Geocoding**: Uses Nominatim API to show the nearest city or ocean the ISS is currently over.
- **Astronauts**: Displays a list of astronauts currently on board the ISS.

### 📰 News Dashboard
- **Space News**: Fetches the latest space-related articles using NewsAPI.
- **Search & Filter**: Search by keywords and filter by source/category.
- **Caching**: Implements `localStorage` caching (15-minute TTL) to optimize API usage and load times.
- **Skeleton Loaders**: Smooth loading experience during data fetching.

### 🤖 Restricted AI Chatbot
- **Mistral-7B Powered**: Integrated via Hugging Face Inference API.
- **Context-Aware**: The bot is restricted to answering questions based *only* on the current ISS telemetry and fetched news headlines.
- **Memory**: Stores the last 30 messages in `localStorage`.
- **Clear Chat**: Easily reset the conversation.

### 📊 Data Visualization
- **Speed History**: A Recharts Line Chart showing the last 30 speed data points.
- **News Distribution**: A Recharts Doughnut Chart showing the distribution of news articles by source.

### 🎨 UI/UX
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop.
- **Theme Toggle**: Light and Dark mode support with persistence.
- **Modern Aesthetics**: Built with Tailwind CSS, featuring glassmorphism and subtle animations.

## 📂 Project Structure
```text
/src
  /components
    AIChatbot.jsx
    Charts.jsx
    ISSMap.jsx
    NewsDashboard.jsx
    Skeleton.jsx
    ThemeToggle.jsx
  /hooks
    useLocalStorage.js
  /utils
    api.js
    haversine.js
  App.jsx
  main.jsx
  index.css
```
