import { getMockPosts } from '../src/utils/reddit.js';
import { analyzeSubredditVibe } from '../src/utils/sentiment.js';

console.log("--- Testing ReactJS Sentiment ---");
const reactPosts = getMockPosts('reactjs');
const reactVibe = analyzeSubredditVibe(reactPosts);
console.log("Vibe Score:", reactVibe.vibeScore);
console.log("Vibe Label:", reactVibe.vibeLabel);
console.log("Positive Count:", reactVibe.positiveCount);
console.log("Neutral Count:", reactVibe.neutralCount);
console.log("Negative Count:", reactVibe.negativeCount);

console.log("\n--- Testing Bollywood Sentiment ---");
const bollywoodPosts = getMockPosts('bollywood');
const bollywoodVibe = analyzeSubredditVibe(bollywoodPosts);
console.log("Vibe Score:", bollywoodVibe.vibeScore);
console.log("Vibe Label:", bollywoodVibe.vibeLabel);
console.log("Positive Count:", bollywoodVibe.positiveCount);
console.log("Neutral Count:", bollywoodVibe.neutralCount);
console.log("Negative Count:", bollywoodVibe.negativeCount);

console.log("\n--- Testing Cricket Sentiment (Dynamic) ---");
const cricketPosts = getMockPosts('cricket');
const cricketVibe = analyzeSubredditVibe(cricketPosts);
console.log("Vibe Score:", cricketVibe.vibeScore);
console.log("Vibe Label:", cricketVibe.vibeLabel);
console.log("Positive Count:", cricketVibe.positiveCount);
console.log("Neutral Count:", cricketVibe.neutralCount);
console.log("Negative Count:", cricketVibe.negativeCount);
