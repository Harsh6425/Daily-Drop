import { Devvit } from "@devvit/public-api";

Devvit.configure({
  redditAPI: true,
  redis: true,
});

// Add menu item to create a new Daily Drop post
Devvit.addMenuItem({
  label: "Create Daily Drop Puzzle",
  location: "subreddit",
  forUserType: "moderator",
  onPress: async (_event, context) => {
    const { reddit, ui } = context;
    const subreddit = await reddit.getCurrentSubreddit();

    const today = new Date().toISOString().split("T")[0];
    const post = await reddit.submitPost({
      title: `🎯 Daily Drop - ${today}`,
      subredditName: subreddit.name,
      preview: (
        <vstack height="100%" width="100%" alignment="middle center">
          <text size="xlarge" weight="bold">
            🎯 Daily Drop
          </text>
          <text size="medium">Loading puzzle...</text>
        </vstack>
      ),
    });

    ui.showToast({ text: "Daily Drop puzzle created!" });
    ui.navigateTo(post);
  },
});

// Main game component - renders WebView with the game
Devvit.addCustomPostType({
  name: "Daily Drop",
  height: "tall",
  render: (_context) => {
    return (
      <vstack height="100%" width="100%">
        <webview id="game" url="index.html" grow />
      </vstack>
    );
  },
});

export default Devvit;
