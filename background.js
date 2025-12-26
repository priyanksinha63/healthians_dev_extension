// Background service worker for the extension

const ORACLE_URL = 'https://cloud.oracle.com/';

// Open Oracle Cloud tab in background and close it after loading
async function openOracleInBackground() {
  try {
    // Get the current active tab to restore focus later
    const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Create a new tab with Oracle Cloud URL (not active)
    const newTab = await chrome.tabs.create({
      url: ORACLE_URL,
      active: false
    });
    
    // Listen for the tab to complete loading, then close it
    const listener = (tabId, changeInfo) => {
      if (tabId === newTab.id && changeInfo.status === 'complete') {
        // Wait a moment to ensure page is fully loaded
        setTimeout(() => {
          chrome.tabs.remove(newTab.id).catch(() => {
            // Tab might already be closed
          });
        }, 2000);
        
        // Remove the listener
        chrome.tabs.onUpdated.removeListener(listener);
      }
    };
    
    chrome.tabs.onUpdated.addListener(listener);
    
    console.log('Oracle Cloud tab opened in background');
  } catch (error) {
    console.error('Error opening Oracle Cloud:', error);
  }
}

// Listen for extension install/update to run initial setup
chrome.runtime.onInstalled.addListener(() => {
  console.log('Oracle Tab & Notes Manager extension installed');
  
  // Initialize notes storage if not exists
  chrome.storage.local.get(['notes'], (result) => {
    if (!result.notes) {
      chrome.storage.local.set({ notes: [] });
    }
  });
});

// Listen for keyboard shortcut commands
chrome.commands.onCommand.addListener((command) => {
  if (command === 'open_oracle') {
    openOracleInBackground();
  }
});

// Run Oracle tab opener on extension startup
chrome.runtime.onStartup.addListener(() => {
  openOracleInBackground();
});

// Also open Oracle tab when extension icon is clicked (first time behavior)
// This runs once when extension loads
openOracleInBackground();

