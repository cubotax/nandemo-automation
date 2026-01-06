chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.type === 'getChannelUrl') {
    let channelUrl = null;

    // Strategy for video pages
    const ownerRenderer = document.querySelector('ytd-video-owner-renderer a.yt-simple-endpoint');
    if (ownerRenderer) {
      channelUrl = ownerRenderer.href;
    } else {
      // Strategy for channel pages
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink && (canonicalLink.href.includes('/channel/') || canonicalLink.href.includes('/@'))) {
        channelUrl = canonicalLink.href;
      }
    }

    sendResponse({ channelUrl: channelUrl });
  }
  return true; // Keep the message channel open for the asynchronous response
});
