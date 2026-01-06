document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('get-url-button').addEventListener('click', function() {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'getChannelUrl' }, function(response) {
        if (response && response.channelUrl) {
          document.getElementById('channel-url').value = response.channelUrl;
        } else {
          document.getElementById('channel-url').value = 'Could not find channel URL.';
        }
      });
    });
  });
});
