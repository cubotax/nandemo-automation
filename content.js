chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'getChannelUrl') {
    // Selector for the channel link on a video page
    const channelLink = document.querySelector('ytd-channel-name a.yt-simple-endpoint');

    if (channelLink && channelLink.href) {
      sendResponse({ channelUrl: channelLink.href });
    } else {
      // Fallback to the canonical URL if the specific selector is not found
      // This might be the case on a channel page itself
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink) {
        sendResponse({ channelUrl: canonicalLink.href });
      } else {
        sendResponse({ channelUrl: null });
      }
    }
    return true; // Keep channel open for this synchronous response
  }

  else if (request.action === 'getAllVideoUrls') {
    // This is an async operation, so we need to handle it carefully.

    // Check if we are on the videos tab.
    if (!window.location.href.includes('/videos')) {
        // Find the "Videos" tab by looking for a link ending with "/videos".
        // This is more robust than checking for the tab title, which is language-dependent.
        const tabs = document.querySelectorAll('yt-tab-shape, .yt-tab-renderer, tp-yt-paper-tab'); // Use multiple selectors for robustness
        let videosTab = null;
        for (const tab of tabs) {
            const link = tab.querySelector('a');
            // The href property gives the full URL. We only care about the path.
            if (link && new URL(link.href).pathname.endsWith('/videos')) {
                videosTab = tab;
                break; // Found it
            }
        }

        if (videosTab) {
            // The clickable element might be the tab itself or the link inside it.
            // Clicking the parent tab is generally safer if it's the designated clickable area.
            videosTab.click();
            // Give the page a moment to navigate before starting the scroll.
            setTimeout(scrollAndScrape, 2000);
        } else {
            // If we can't find the tab, we can't proceed.
            sendResponse({ videoUrls: null });
        }
    } else {
        // Already on the videos tab, just start scraping.
        scrollAndScrape();
    }

    function scrollAndScrape() {
      let videoUrls = new Set();
      const scrollInterval = setInterval(() => {
        const scrollHeight = document.documentElement.scrollHeight;
        window.scrollTo(0, scrollHeight);

        // Allow time for new videos to load
        setTimeout(() => {
          const newScrollHeight = document.documentElement.scrollHeight;

          // Collect URLs after scrolling
          document.querySelectorAll('a#video-title-link').forEach(link => {
            if (link.href) {
              videoUrls.add(link.href);
            }
          });

          // If scroll height hasn't changed, we've reached the bottom
          if (newScrollHeight === scrollHeight) {
            clearInterval(scrollInterval);
            sendResponse({ videoUrls: Array.from(videoUrls) });
          }
        }, 2000); // Wait 2 seconds for content to load
      }, 2500); // Scroll every 2.5 seconds
    }

    return true; // Indicates that the response will be sent asynchronously
  }
});
