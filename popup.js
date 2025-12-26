// Notes Console - CRUD Operations

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const noteTitle = document.getElementById('noteTitle');
  const noteContent = document.getElementById('noteContent');
  const saveBtn = document.getElementById('saveBtn');
  const clearBtn = document.getElementById('clearBtn');
  const searchInput = document.getElementById('searchInput');
  const notesList = document.getElementById('notesList');
  const noteCount = document.getElementById('noteCount');
  const exportBtn = document.getElementById('exportBtn');
  const oracleBtn = document.getElementById('oracleBtn');
  const editingId = document.getElementById('editingId');

  // Load notes on popup open
  loadNotes();

  // Event Listeners
  saveBtn.addEventListener('click', saveNote);
  clearBtn.addEventListener('click', clearForm);
  searchInput.addEventListener('input', handleSearch);
  exportBtn.addEventListener('click', exportNotes);
  oracleBtn.addEventListener('click', openOracle);

  // Keyboard shortcuts
  noteTitle.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      noteContent.focus();
    }
  });

  noteContent.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      saveNote();
    }
  });

  // Load all notes from storage
  function loadNotes() {
    chrome.storage.local.get(['notes'], (result) => {
      const notes = result.notes || [];
      renderNotes(notes);
    });
  }

  // Render notes to the UI
  function renderNotes(notes, searchTerm = '') {
    // Filter notes if search term exists
    let filteredNotes = notes;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(term) || 
        note.content.toLowerCase().includes(term)
      );
    }

    // Sort by date (newest first)
    filteredNotes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    // Update note count
    noteCount.textContent = `${notes.length} note${notes.length !== 1 ? 's' : ''}`;

    // Render notes or empty state
    if (filteredNotes.length === 0) {
      notesList.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">${searchTerm ? '🔍' : '📋'}</span>
          <p>${searchTerm ? 'No notes found matching your search.' : 'No notes yet. Create your first note!'}</p>
        </div>
      `;
      return;
    }

    notesList.innerHTML = filteredNotes.map(note => `
      <div class="note-card" data-id="${note.id}">
        <div class="note-card-header">
          <span class="note-title">${escapeHtml(note.title)}</span>
          <div class="note-actions">
            <button class="note-action-btn edit" onclick="editNote('${note.id}')" title="Edit">✏️</button>
            <button class="note-action-btn delete" onclick="deleteNote('${note.id}')" title="Delete">🗑️</button>
          </div>
        </div>
        <div class="note-content">${escapeHtml(note.content)}</div>
        <div class="note-date">${formatDate(note.updatedAt)}</div>
      </div>
    `).join('');
  }

  // Save note (Create or Update)
  function saveNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    const id = editingId.value;

    if (!title) {
      showToast('Please enter a title', 'error');
      noteTitle.focus();
      return;
    }

    if (!content) {
      showToast('Please enter some content', 'error');
      noteContent.focus();
      return;
    }

    chrome.storage.local.get(['notes'], (result) => {
      let notes = result.notes || [];
      const now = new Date().toISOString();

      if (id) {
        // Update existing note
        const index = notes.findIndex(n => n.id === id);
        if (index !== -1) {
          notes[index] = {
            ...notes[index],
            title,
            content,
            updatedAt: now
          };
          showToast('Note updated successfully!', 'success');
        }
      } else {
        // Create new note
        const newNote = {
          id: generateId(),
          title,
          content,
          createdAt: now,
          updatedAt: now
        };
        notes.push(newNote);
        showToast('Note created successfully!', 'success');
      }

      chrome.storage.local.set({ notes }, () => {
        clearForm();
        loadNotes();
      });
    });
  }

  // Edit note - populate form
  window.editNote = function(id) {
    chrome.storage.local.get(['notes'], (result) => {
      const notes = result.notes || [];
      const note = notes.find(n => n.id === id);
      
      if (note) {
        noteTitle.value = note.title;
        noteContent.value = note.content;
        editingId.value = note.id;
        saveBtn.innerHTML = '<span class="btn-icon">✅</span> Update Note';
        noteTitle.focus();
      }
    });
  };

  // Delete note
  window.deleteNote = function(id) {
    if (!confirm('Are you sure you want to delete this note?')) {
      return;
    }

    chrome.storage.local.get(['notes'], (result) => {
      let notes = result.notes || [];
      notes = notes.filter(n => n.id !== id);

      chrome.storage.local.set({ notes }, () => {
        showToast('Note deleted!', 'success');
        loadNotes();
        
        // Clear form if we were editing this note
        if (editingId.value === id) {
          clearForm();
        }
      });
    });
  };

  // Clear form
  function clearForm() {
    noteTitle.value = '';
    noteContent.value = '';
    editingId.value = '';
    saveBtn.innerHTML = '<span class="btn-icon">💾</span> Save Note';
    noteTitle.focus();
  }

  // Handle search
  function handleSearch() {
    const searchTerm = searchInput.value.trim();
    chrome.storage.local.get(['notes'], (result) => {
      const notes = result.notes || [];
      renderNotes(notes, searchTerm);
    });
  }

  // Export notes as JSON file
  function exportNotes() {
    chrome.storage.local.get(['notes'], (result) => {
      const notes = result.notes || [];
      
      if (notes.length === 0) {
        showToast('No notes to export', 'error');
        return;
      }

      const dataStr = JSON.stringify(notes, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `notes-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showToast('Notes exported!', 'success');
    });
  }

  // Open Oracle Cloud in background
  function openOracle() {
    chrome.tabs.create({
      url: 'https://cloud.oracle.com/',
      active: false
    });
    showToast('Oracle Cloud opened in background', 'success');
  }

  // Utility: Generate unique ID
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Utility: Escape HTML to prevent XSS
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Utility: Format date
  function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }

  // Show toast notification
  function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after delay
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
});

