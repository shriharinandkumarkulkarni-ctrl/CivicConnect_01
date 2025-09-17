// Frontend logic for the civic issue reporter.
// Uses Fetch API to POST new issues and GET the list from the Express backend.

/** @type {HTMLFormElement} */
const form = document.getElementById('issueForm');
/** @type {HTMLDivElement} */
const issuesListEl = document.getElementById('issuesList');
/** @type {HTMLParagraphElement} */
const formStatusEl = document.getElementById('formStatus');

// Helper to render the list of issues in the DOM
function renderIssues(issues) {
    if (!Array.isArray(issues) || issues.length === 0) {
        issuesListEl.innerHTML = '<p class="muted">No issues submitted yet.</p>';
        return;
    }

    issuesListEl.innerHTML = issues
        .slice()
        .reverse() // show latest first
        .map((issue) => {
                const created = new Date(issue.createdAt);
                const dateStr = isNaN(created.getTime()) ? '' : created.toLocaleString();
                return `
        <article class="issue">
          <h3>${escapeHtml(issue.category)} — ${escapeHtml(issue.location)}</h3>
          <p>${escapeHtml(issue.description)}</p>
          <p class="muted">Reported by ${escapeHtml(issue.name)}${dateStr ? ` • ${dateStr}` : ''}</p>
        </article>
      `;
    })
    .join('');
}

// Simple HTML escaper to avoid injecting raw content
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Load existing issues on page load
async function loadIssues() {
  try {
    const response = await fetch('/api/issues');
    if (!response.ok) throw new Error('Failed to fetch issues');
    const data = await response.json();
    renderIssues(data);
  } catch (err) {
    issuesListEl.innerHTML = `<p class="muted">Error loading issues. ${escapeHtml(err.message)}</p>`;
  }
}

// Handle form submission: POST the new issue and refresh the list
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formStatusEl.textContent = 'Submitting...';

  const name = document.getElementById('name').value.trim();
  const category = document.getElementById('category').value.trim();
  const description = document.getElementById('description').value.trim();
  const location = document.getElementById('location').value.trim();

  try {
    const response = await fetch('/api/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, category, description, location })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(err.error || 'Failed to submit issue');
    }

    // Clear the form on success
    form.reset();
    formStatusEl.textContent = 'Submitted!';
    // Reload issues list
    await loadIssues();
    setTimeout(() => { formStatusEl.textContent = ''; }, 1200);
  } catch (err) {
    formStatusEl.textContent = `Error: ${err.message}`;
  }
});

// Kick off initial load
loadIssues();