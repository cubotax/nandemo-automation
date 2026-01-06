document.addEventListener('DOMContentLoaded', function() {
  const channelUrlInput = document.getElementById('channel-url');
  const copyButton = document.getElementById('copy-button');

  // Automatically get the URL when the popup opens
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    // Ensure the tab is a YouTube page before sending the message
    if (tabs[0].url.includes("youtube.com")) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'getChannelUrl' }, function(response) {
        if (response && response.channelUrl) {
          channelUrlInput.value = response.channelUrl;
        } else {
          channelUrlInput.value = 'Channel URL not found.';
        }
      });
    } else {
        channelUrlInput.value = 'Not a YouTube page.';
    }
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
});
