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
  }
  // Keep the message channel open for async response
  return true;
});
