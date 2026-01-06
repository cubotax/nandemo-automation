document.addEventListener('DOMContentLoaded', function() {
  const channelUrlInput = document.getElementById('channel-url');
  const copyButton = document.getElementById('copy-button');
  const getAllVideosButton = document.getElementById('get-all-videos-button');
  const videoUrlsTextarea = document.getElementById('video-urls');

  // Automatically get the channel URL when the popup opens
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (tabs.length === 0 || !tabs[0].url.includes("youtube.com")) {
      channelUrlInput.value = 'Not a YouTube page.';
      return;
    }
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getChannelUrl' }, function(response) {
      if (chrome.runtime.lastError) {
        channelUrlInput.value = 'Error communicating with page.';
        console.error(chrome.runtime.lastError);
        return;
      }
      if (response && response.channelUrl) {
        channelUrlInput.value = response.channelUrl;
      } else {
        channelUrlInput.value = 'Channel URL not found.';
      }
    });
  });

  // Handle the copy button click
  copyButton.addEventListener('click', function() {
    if (channelUrlInput.value && channelUrlInput.value !== 'Channel URL not found.' && channelUrlInput.value !== 'Not a YouTube page.') {
      navigator.clipboard.writeText(channelUrlInput.value).then(() => {
        copyButton.textContent = 'Copied!';
        setTimeout(() => {
          copyButton.textContent = 'Copy';
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
      });
    }
  });

  // Handle the "Get All Video URLs" button click
  getAllVideosButton.addEventListener('click', function() {
    videoUrlsTextarea.value = 'Getting URLs...';
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs.length === 0 || !tabs[0].url.includes("youtube.com")) {
        videoUrlsTextarea.value = 'Not a YouTube page.';
        return;
      }
      chrome.tabs.sendMessage(tabs[0].id, { action: 'getAllVideoUrls' }, function(response) {
        if (chrome.runtime.lastError) {
          videoUrlsTextarea.value = 'Error: Could not retrieve video URLs. Make sure you are on a channel\'s video page.';
          console.error(chrome.runtime.lastError);
          return;
        }
        if (response && response.videoUrls && response.videoUrls.length > 0) {
          videoUrlsTextarea.value = response.videoUrls.join('\n');
        } else {
          videoUrlsTextarea.value = 'No video URLs found. Navigate to the channel\'s "Videos" tab and try again.';
        }
      });
    });
  });
});
