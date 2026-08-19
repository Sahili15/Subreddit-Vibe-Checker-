/**
 * Helper to generate 50 realistic mock posts for popular subreddits.
 * This guarantees the dashboard renders beautifully with mock data in case the public 
 * unauthenticated Reddit API blocks the request (standard behavior since May 2026).
 */
export function getMockPosts(subreddit) {
  const sub = subreddit.trim().replace(/\s+/g, '').toLowerCase().replace(/^[rR]\//, '');
  
  // Specific templates for popular subreddits to make the dashboard look realistic
  const templates = {
    javascript: [
      { title: "Vite 8 has been released! It is absolutely amazing", score: 205, comments: 23, author: "Plorntus", permalink: "/r/javascript/comments/1rs17jt/vite_8_has_been_released/" },
      { title: "Vite 8.1 has been released and includes the experimental full bundle mode!", score: 163, comments: 7, author: "manniL", permalink: "/r/javascript/comments/1udf7pg/vite_81_has_been_released_and_includes_the/" },
      { title: "Temporal: The 9-Year Journey to Fix Time in JavaScript", score: 126, comments: 41, author: "robpalme", permalink: "/r/javascript/comments/1rqx4dh/temporal_the_9year_journey_to_fix_time_in/" },
      { title: "[AskJS] So nobody is building classic client/server anymore? It is so sad", score: 90, comments: 65, author: "BraveStatement5850", permalink: "/r/javascript/comments/1nm5m5h/askjs_so_nobody_is_building_classic_clientserver/" }
    ],
    reactjs: [
      { title: "React 19 Release underwhelming or just me?", score: 250, comments: 24, author: "byt4lion", permalink: "/r/reactjs/comments/1igqagj/react_19_release_underwhelming_or_just_me/" },
      { title: "What's the current situation in Remix? I heard that it's merging with React Router where should I start? R.Router or Remix", score: 18, comments: 20, author: "fcnealv", permalink: "/r/reactjs/comments/1jqd7rx/whats_the_current_situation_in_remix_i_heard_that/" },
      { title: "Should I learn Redux or Zustand? (Zustand is awesome!)", score: 180, comments: 50, author: "i_hate_patrice", permalink: "/r/reactjs/comments/r9e8nl/should_i_learn_redux_or_zustand/" },
      { title: "Show of hands - who is using the React Compiler in prod?", score: 26, comments: 26, author: "alfcalderone", permalink: "/r/reactjs/comments/1n1fvu7/show_of_hands_who_is_using_the_react_compiler_in/" }
    ],
    gaming: [
      { title: "Chrono Trigger | This game was a MASTERPIECE", score: 5462, comments: 405, author: "UFCFan918", permalink: "/r/gaming/comments/pkoo4m/chrono_trigger_this_game_was_a_masterpiece/" },
      { title: "Portal 2 is an utter masterpiece", score: 545, comments: 122, author: "seanyk88", permalink: "/r/gaming/comments/19cdtj3/portal_2_is_an_utter_masterpiece/" },
      { title: "Elden Ring is truly a masterpiece, but so difficult!", score: 60824, comments: 1190, author: "skubmancer", permalink: "/r/gaming/comments/t1in7b/elden_ring_is_truly_a_masterpiece/" }
    ],
    funny: [
      { title: "\"No one can be told what the Matrix is. You have to see it for yourself\"", score: 23596, comments: 183, author: "Tata_Colores", permalink: "/r/funny/comments/1rvah7v/no_one_can_be_told_what_the_matrix_is_you_have_to/" },
      { title: "Security tip: Always keep your passwords in a dedicated notebook. Bonus points if it's labeled 'Passwords'.", score: 3319, comments: 357, author: "Vermilinguae", permalink: "/r/funny/comments/1mhfrz9/security_tip_always_keep_your_passwords_in_a/" },
      { title: "Job interview tips (Very funny!)", score: 4500, comments: 350, author: "techrev42", permalink: "/r/funny/comments/3ad2fe/job_interview_tips/" }
    ],
    bollywood: [
      { title: "Bandar - Reviews and Discussions", score: 152, comments: 82, author: "AutoModerator", permalink: "/r/bollywood/comments/1tx5iux/bandar_reviews_and_discussions/" },
      { title: "Pathaan - Reviews and Discussions: An awesome action blockbuster!", score: 1520, comments: 450, author: "AutoModerator", permalink: "/r/bollywood/comments/10ka5ct/pathaan_reviews_and_discussions/" },
      { title: "What was it with Dangal that its box office collection are so hard to break? Why is Aamir Khan's character shown so OP in each of his movies?", score: 620, comments: 85, author: "aamir_fan_99", permalink: "/r/bollywood/comments/tzuy4t/what_was_it_with_dangal_that_its_box_office/" }
    ]
  };

  let list = templates[sub];
  let isDynamicFallback = false;
  
  if (!list) {
    isDynamicFallback = true;
    const displayName = subreddit.trim().split(/\s+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    list = [
      { title: `What are your thoughts on the latest ${displayName} trends?`, score: 1200, comments: 240, author: `${sub}_enthusiast` },
      { title: `Can we talk about how amazing the new release in ${displayName} is?`, score: 3200, comments: 650, author: `${sub}_critic` },
      { title: `I am absolutely tired of the current state of ${displayName}. It is terrible`, score: 2450, comments: 780, author: `grumpy_${sub}` },
      { title: `Official ${displayName} Review and Discussion Megathread`, score: 5400, comments: 920, author: "AutoModerator" },
      { title: `Show of hands - who is actually following the new ${displayName} rules?`, score: 450, comments: 120, author: `active_${sub}_user` },
      { title: `This new update in the ${displayName} space is an absolute lifesaver!`, score: 1500, comments: 85, author: `${sub}_wizard` },
      { title: `Can we all agree that this was a complete masterpiece for ${displayName}?`, score: 6200, comments: 1100, author: `masterpiece_${sub}` },
      { title: `Struggling with motivation in ${displayName} today. It's difficult but I will try.`, score: 850, comments: 120, author: `relatable_${sub}` },
      { title: `An awesome collection of ${displayName} resources worth checking out`, score: 2800, comments: 110, author: `${sub}_lover` },
      { title: `My experience in the ${displayName} community for 5 years. Best choice ever.`, score: 4500, comments: 340, author: `${sub}_vet` }
    ];
  }

  const posts = [];

  // Populate exactly 50 mock posts by cycling and randomizing
  for (let i = 0; i < 50; i++) {
    const template = list[i % list.length];
    const scoreOffset = Math.floor(Math.random() * 150) - 75;
    const commentsOffset = Math.floor(Math.random() * 30) - 15;
    
    const hasRealLink = !!template.permalink;
    const permalink = hasRealLink 
      ? `https://www.reddit.com${template.permalink}` 
      : `https://www.reddit.com/r/${sub}`;
    const url = permalink;

    posts.push({
      id: `${sub}_post_${i}`,
      title: `${template.title}${i >= list.length ? ` (Discussion Thread #${Math.ceil(i/list.length)})` : ''}`,
      author: template.author,
      score: Math.max(15, template.score + scoreOffset),
      num_comments: Math.max(2, template.comments + commentsOffset),
      permalink: permalink,
      url: url,
      created_utc: Math.floor(Date.now() / 1000) - (i * 3600),
      thumbnail: null,
      subreddit: subreddit,
      is_self: true,
      selftext: `This is mock description text for post #${i} in r/${subreddit}.`
    });
  }

  return posts;
}

/**
 * Fetches the top 50 "Hot" posts of a subreddit.
 * Uses a user-provided token if available. Otherwise tries unauthenticated JSON feed via proxies,
 * and falls back to realistic Mock Data if unauthenticated access is blocked (default Reddit behavior since May 2026).
 * 
 * @param {string} subreddit Name of the subreddit
 * @param {string} token Optional Reddit OAuth access token
 * @returns {Promise<Array>} List of post objects, with a custom flag if it is mock data
 */
export async function fetchSubredditHot(subreddit, token = null) {
  const cleanSubreddit = subreddit.trim().replace(/\s+/g, '').toLowerCase().replace(/^[rR]\//, '');
  if (!cleanSubreddit) {
    throw new Error('Please enter a valid subreddit name');
  }

  // 1. If an OAuth token is provided, fetch directly from oauth.reddit.com
  if (token && token.trim()) {
    console.log(`Using OAuth token to fetch r/${cleanSubreddit}...`);
    try {
      const url = `https://oauth.reddit.com/r/${cleanSubreddit}/hot?limit=50`;
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token.trim()}`,
          'User-Agent': 'vibe-check-reddit-app/1.0.0 (by /u/candidate)'
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.data && data.data.children) {
          const posts = parseRedditResponse(data.data.children);
          posts.isMock = false;
          return posts;
        }
      } else {
        console.warn(`OAuth fetch returned status ${response.status}`);
      }
    } catch (err) {
      console.warn('OAuth fetch failed:', err.message);
    }
  }

  // 2. Try unauthenticated fetch via CORS proxies (will likely hit 403 due to Reddit API restrictions)
  const redditUrl = `https://www.reddit.com/r/${cleanSubreddit}/hot.json?limit=50`;
  const proxies = [
    async () => {
      const url = `https://corsproxy.io/?url=${encodeURIComponent(redditUrl)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      return await response.json();
    },
    async () => {
      const url = `https://api.allorigins.win/get?url=${encodeURIComponent(redditUrl)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const data = await response.json();
      return JSON.parse(data.contents);
    }
  ];

  for (let i = 0; i < proxies.length; i++) {
    try {
      console.log(`Trying unauthenticated Proxy ${i + 1} for r/${cleanSubreddit}...`);
      const data = await proxies[i]();
      if (data && data.data && data.data.children) {
        console.log(`Successfully fetched live data via Proxy ${i + 1}!`);
        const posts = parseRedditResponse(data.data.children);
        posts.isMock = false;
        return posts;
      }
    } catch (err) {
      console.warn(`Proxy ${i + 1} failed: ${err.message}`);
    }
  }

  // 3. Fallback: Return high-quality mock data when unauthenticated access is blocked (standard behavior)
  console.log(`Falling back to static mock data for r/${cleanSubreddit}...`);
  const mockPosts = getMockPosts(cleanSubreddit);
  mockPosts.isMock = true; // Set flag to notify App UI that mock data is active
  return mockPosts;
}

function parseRedditResponse(children) {
  return children.map(child => {
    const post = child.data;
    return {
      id: post.id,
      title: post.title,
      author: post.author,
      score: post.score,
      num_comments: post.num_comments,
      permalink: `https://reddit.com${post.permalink}`,
      url: post.url,
      created_utc: post.created_utc,
      thumbnail: post.thumbnail && post.thumbnail.startsWith('http') ? post.thumbnail : null,
      subreddit: post.subreddit,
      is_self: post.is_self,
      selftext: post.selftext
    };
  });
}
