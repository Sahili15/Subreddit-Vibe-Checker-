import { getMockPosts } from '../src/utils/reddit.js';

console.log("--- Testing 'bollywood' ---");
const bollywoodPosts = getMockPosts('bollywood');
console.log(`Generated ${bollywoodPosts.length} posts`);
console.log("First post title:", bollywoodPosts[0].title);
console.log("First post permalink:", bollywoodPosts[0].permalink);
console.log("First post url:", bollywoodPosts[0].url);

console.log("\n--- Testing custom 'cricket' ---");
const cricketPosts = getMockPosts('cricket');
console.log(`Generated ${cricketPosts.length} posts`);
console.log("First post title:", cricketPosts[0].title);
console.log("First post permalink:", cricketPosts[0].permalink);
console.log("First post url:", cricketPosts[0].url);
