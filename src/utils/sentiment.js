import Sentiment from 'sentiment';

// Handle CommonJS / ESM differences
const SentimentClass = Sentiment.default || Sentiment;
let sentimentInstance = null;

try {
  if (typeof SentimentClass === 'function') {
    sentimentInstance = new SentimentClass();
  }
} catch (e) {
  console.warn('Failed to initialize npm sentiment package, using fallback analyzer:', e);
}

// Fallback Lexicon (AFINN-165 subset of most common words + simple matching)
const FALLBACK_LEXICON = {
  // Positive words
  'love': 3, 'loved': 3, 'loves': 3, 'loving': 3, 'great': 3, 'awesome': 4,
  'good': 2, 'nice': 1, 'happy': 3, 'best': 3, 'cool': 2, 'amazing': 4,
  'beautiful': 3, 'excellent': 3, 'wonderful': 4, 'fantastic': 4,
  'perfect': 3, 'joy': 3, 'glad': 3, 'proud': 2, 'super': 3, 'helpful': 2,
  'wow': 3, 'smile': 2, 'fun': 4, 'funny': 4, 'win': 4, 'winner': 4,
  'won': 3, 'smart': 2, 'bright': 1, 'easy': 1, 'recommend': 2, 'agree': 1,
  'success': 2, 'successful': 3, 'celebrate': 3, 'thanks': 2, 'thank': 2,
  'excited': 3, 'exciting': 3, 'interest': 1, 'interested': 2, 'interesting': 2,
  'hope': 1, 'hopeful': 2, 'top': 2, 'up': 1, 'plus': 1, 'yes': 1,
  'like': 2, 'liked': 2, 'likes': 2, 'enjoy': 2, 'enjoyed': 2, 'safe': 1,
  'lol': 3, 'haha': 3, 'lmao': 4, 'heya': 1, 'welcome': 2, 'pure': 1,
  'clean': 1, 'fresh': 1, 'worth': 2, 'improvement': 2, 'improved': 2,
  'valuable': 2, 'useful': 2, 'positive': 2, 'solid': 2, 'gorgeous': 3,
  'masterpiece': 4, 'sizzling': 2, 'blockbuster': 3, 'blockbusting': 3,
  
  // Negative words
  'hate': -3, 'hated': -3, 'hates': -3, 'hating': -3, 'bad': -2, 'worst': -3,
  'worse': -3, 'terrible': -3, 'awful': -3, 'sad': -2, 'angry': -3,
  'disappointing': -2, 'disappointed': -2, 'disappoint': -2, 'poor': -2,
  'annoying': -2, 'annoyed': -2, 'annoy': -2, 'fail': -2, 'failed': -2,
  'failure': -2, 'error': -2, 'bug': -2, 'bugs': -2, 'broken': -1,
  'crash': -2, 'crashed': -2, 'crashes': -2, 'kill': -3, 'killed': -3,
  'kills': -3, 'die': -3, 'died': -3, 'dead': -3, 'hurt': -2, 'pain': -2,
  'scared': -2, 'afraid': -2, 'worry': -3, 'worried': -3, 'loss': -2,
  'lose': -3, 'lost': -3, 'uhoh': -2, 'no': -1, 'not': -1, 'none': -1,
  'hard': -1, 'difficult': -1, 'wrong': -2, 'expensive': -1, 'cheap': -1,
  'boring': -2, 'bore': -2, 'bored': -2, 'weird': -1, 'strange': -1,
  'fuck': -4, 'shit': -3, 'damn': -2, 'ass': -2, 'bitch': -5,
  'wasting': -2, 'waste': -2, 'wasted': -2, 'useless': -2, 'garbage': -3,
  'trash': -3, 'fake': -3, 'scam': -3, 'warning': -1, 'warn': -1,
  'dangerous': -2, 'danger': -2, 'critical': -1, 'serious': -1, 'issue': -1,
  'issues': -1, 'problem': -2, 'problems': -2, 'fear': -2, 'anxiety': -2,
  'shame': -2, 'guilt': -2, 'lonely': -2, 'sadness': -2, 'depressed': -3,
  'struggle': -2, 'annoyance': -2, 'weak': -2, 'unhappy': -2, 'underwhelming': -2,
  'cringe': -2, 'pretentious': -2, 'mediocre': -1, 'horrible': -3, 'sucked': -3,
  'flawed': -2
};

/**
 * Analyzes the sentiment of a single string.
 * Falls back to local AFINN implementation if the npm package fails.
 * 
 * @param {string} text The string to analyze
 * @returns {object} Sentiment details
 */
export function analyzeSentiment(text) {
  if (!text) return { score: 0, comparative: 0, positiveWords: [], negativeWords: [] };

  // Fallback parser: clean up punctuation and parse tokens
  const cleanText = text.toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, "");
  
  const tokens = cleanText.split(/\s+/).filter(Boolean);
  
  let score = 0;
  const positiveWords = [];
  const negativeWords = [];

  tokens.forEach(token => {
    if (FALLBACK_LEXICON[token] !== undefined) {
      const wordScore = FALLBACK_LEXICON[token];
      score += wordScore;
      if (wordScore > 0) {
        positiveWords.push(token);
      } else if (wordScore < 0) {
        negativeWords.push(token);
      }
    }
  });

  return {
    score,
    comparative: tokens.length ? (score / tokens.length) : 0,
    positiveWords: Array.from(new Set(positiveWords)),
    negativeWords: Array.from(new Set(negativeWords))
  };
}

/**
 * Runs sentiment analysis on an array of posts and aggregates the metrics.
 * 
 * @param {Array} posts List of posts
 * @returns {object} Aggregated statistics and analyzed posts
 */
export function analyzeSubredditVibe(posts) {
  if (!posts || posts.length === 0) {
    return {
      vibeScore: 50,
      vibeLabel: 'Neutral Vibe 😐',
      averageScore: 0,
      positiveCount: 0,
      neutralCount: 0,
      negativeCount: 0,
      mostPositivePost: null,
      mostNegativePost: null,
      topKeywords: [],
      analyzedPosts: []
    };
  }

  let totalScore = 0;
  let positiveCount = 0;
  let neutralCount = 0;
  let negativeCount = 0;

  let mostPositivePost = null;
  let mostNegativePost = null;

  const keywordCounts = {};

  const analyzedPosts = posts.map(post => {
    const sentiment = analyzeSentiment(post.title);
    totalScore += sentiment.score;

    let sentimentType = 'neutral';
    if (sentiment.score > 0) {
      sentimentType = 'positive';
      positiveCount++;
    } else if (sentiment.score < 0) {
      sentimentType = 'negative';
      negativeCount++;
    } else {
      neutralCount++;
    }

    const analyzed = {
      ...post,
      sentimentScore: sentiment.score,
      sentimentType,
      sentimentComparative: sentiment.comparative,
      positiveWords: sentiment.positiveWords,
      negativeWords: sentiment.negativeWords
    };

    // Track most positive post (favoring higher score, or higher upvotes on ties)
    if (!mostPositivePost || 
        analyzed.sentimentScore > mostPositivePost.sentimentScore ||
        (analyzed.sentimentScore === mostPositivePost.sentimentScore && analyzed.score > mostPositivePost.score)) {
      mostPositivePost = analyzed;
    }

    // Track most negative post (favoring lower score, or higher upvotes on ties)
    if (!mostNegativePost || 
        analyzed.sentimentScore < mostNegativePost.sentimentScore ||
        (analyzed.sentimentScore === mostNegativePost.sentimentScore && analyzed.score > mostNegativePost.score)) {
      mostNegativePost = analyzed;
    }

    // Count keywords
    const allKeyWords = [...sentiment.positiveWords, ...sentiment.negativeWords];
    allKeyWords.forEach(word => {
      keywordCounts[word] = (keywordCounts[word] || 0) + 1;
    });

    return analyzed;
  });

  // Calculate vibe score (0 - 100) based on ratio of positive posts to total emotional (non-neutral) posts
  const emotionalCount = positiveCount + negativeCount;
  let vibeScore = 50;
  if (emotionalCount > 0) {
    vibeScore = Math.round((positiveCount / emotionalCount) * 100);
  } else if (posts.length > 0) {
    // If everything is completely neutral, it's 50%
    vibeScore = 50;
  }

  let vibeLabel = 'Neutral Vibe 😐';
  if (vibeScore >= 80) vibeLabel = 'Very Positive 🔥';
  else if (vibeScore >= 60) vibeLabel = 'Mostly Positive 👍';
  else if (vibeScore >= 45) vibeLabel = 'Neutral Vibe 😐';
  else if (vibeScore >= 25) vibeLabel = 'Mostly Negative 👎';
  else vibeLabel = 'Very Negative / Angry 🤬';

  // Format top keywords driving the vibe
  const topKeywords = Object.entries(keywordCounts)
    .map(([word, count]) => {
      // Find score from fallback lexicon or default to 0
      const score = FALLBACK_LEXICON[word.toLowerCase()] || 0;
      return {
        word,
        count,
        sentiment: score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral',
        score
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  const averageScore = totalScore / posts.length;

  return {
    vibeScore,
    vibeLabel,
    averageScore: Number(averageScore.toFixed(2)),
    positiveCount,
    neutralCount,
    negativeCount,
    mostPositivePost: mostPositivePost && mostPositivePost.sentimentScore > 0 ? mostPositivePost : null,
    mostNegativePost: mostNegativePost && mostNegativePost.sentimentScore < 0 ? mostNegativePost : null,
    topKeywords,
    analyzedPosts
  };
}
