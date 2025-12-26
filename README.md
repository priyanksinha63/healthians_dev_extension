# Oracle Tab & Notes Manager Extension

A Chrome extension that automatically opens Oracle Cloud in the background and provides a notes console accessible via keyboard shortcut.

## Features

### 🌐 Oracle Cloud Background Tab
- Opens [https://cloud.oracle.com/](https://cloud.oracle.com/) in a background tab
- Automatically closes the tab after loading
- Can be triggered manually with **Ctrl+Shift+O** (or **Cmd+Shift+O** on Mac)

### 📝 Notes Console
- Open with **Ctrl+0** (or **Cmd+0** on Mac) or click the extension icon
- **Create** new notes with title and content
- **Read** all saved notes with search functionality
- **Update** existing notes by clicking the edit button
- **Delete** notes you no longer need
- **Export** notes as JSON file for backup
- Notes are saved locally using Chrome's storage API

## Installation

### Method 1: Load as Unpacked Extension (Developer Mode)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `oracle-notes-extension` folder
5. The extension is now installed!

### Method 2: Create Icons (Optional)

The extension works without custom icons, but you can add them:

1. Create 16x16, 48x48, and 128x128 pixel PNG images
2. Save them as `icon16.png`, `icon48.png`, `icon128.png` in the `icons/` folder

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+0` / `Cmd+0` | Open Notes Console |
| `Ctrl+Shift+O` / `Cmd+Shift+O` | Open Oracle Cloud in background |
| `Ctrl+Enter` | Save note (when in notes console) |

> **Note:** Chrome may have conflicts with `Ctrl+0` (zoom reset). You can customize shortcuts at `chrome://extensions/shortcuts`

## Usage

### Creating a Note
1. Open the notes console (`Ctrl+0` or click icon)
2. Enter a title
3. Enter your note content
4. Click "Save Note" or press `Ctrl+Enter`

### Editing a Note
1. Find the note in the list
2. Click the ✏️ (edit) button
3. Modify the title or content
4. Click "Update Note"

### Deleting a Note
1. Find the note in the list
2. Click the 🗑️ (delete) button
3. Confirm deletion

### Searching Notes
- Type in the search box to filter notes by title or content

### Exporting Notes
- Click "Export" button to download all notes as a JSON file

## File Structure

```
oracle-notes-extension/
├── manifest.json      # Extension configuration
├── background.js      # Service worker for background tasks
├── popup.html         # Notes console UI
├── popup.css          # Styling
├── popup.js           # Notes CRUD logic
├── icons/             # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # This file
```

## Data Storage

Notes are stored locally using Chrome's `storage.local` API. This means:
- Data persists across browser sessions
- Data is synced if you're signed into Chrome (with sync enabled)
- Data is stored on your device, not on external servers

## Troubleshooting

### Keyboard shortcuts not working?
1. Go to `chrome://extensions/shortcuts`
2. Find "Oracle Tab & Notes Manager"
3. Set your preferred shortcuts

### Extension not loading?
1. Make sure Developer mode is enabled
2. Check for errors in `chrome://extensions/`
3. Click "Errors" on the extension card if present

## License

MIT License - Feel free to modify and distribute.

