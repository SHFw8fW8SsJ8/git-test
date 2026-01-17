document.addEventListener('DOMContentLoaded', () => {
  const adminForm = document.getElementById('adminForm');
  const adminIdInput = document.getElementById('admin_id');
  const adminTitleInput = document.getElementById('admin_title');
  const adminDateInput = document.getElementById('admin_date');
  const adminAuthorInput = document.getElementById('admin_author');
  const adminHeroInput = document.getElementById('admin_hero');
  const adminHeroUploadInput = document.getElementById('admin_hero_upload');
  const adminHeroPreview = document.getElementById('admin_hero_preview');
  const adminExcerptInput = document.getElementById('admin_excerpt');
  const adminContentInput = document.getElementById('admin_content');
  const adminCategoriesInput = document.getElementById('admin_categories');
  const adminGalleryInput = document.getElementById('admin_gallery');
  const adminSubmitButton = document.getElementById('admin_submit');
  const adminResetButton = document.getElementById('admin_reset');
  const adminPostsTbody = document.getElementById('adminPostsTbody');
  const adminStatusSpan = document.getElementById('admin_status');

  // Login elements
  const loginForm = document.getElementById('loginForm');
  const loginSection = document.getElementById('loginSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const loginError = document.getElementById('login_error');

  const API_BASE_URL = '/api/posts';
  const UPLOAD_URL = '/api/upload';

  // Helper to show status messages
  const showStatus = (message, isError = false) => {
    adminStatusSpan.textContent = message;
    adminStatusSpan.style.color = isError ? 'red' : 'green';
    setTimeout(() => {
      adminStatusSpan.textContent = '';
      adminStatusSpan.style.color = '';
    }, 3000);
  };

  // Fetch and display posts
  const fetchPosts = async () => {
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const { posts } = await response.json();
      adminPostsTbody.innerHTML = ''; // Clear existing rows
      posts.forEach(post => {
        const row = adminPostsTbody.insertRow();
        row.innerHTML = `
          <td class="py-[8px] px-[8px]">${post.id}</td>
          <td class="py-[8px] px-[8px]">${post.title}</td>
          <td class="py-[8px] px-[8px]">${post.date}</td>
          <td class="py-[8px] px-[8px]">${post.author}</td>
          <td class="py-[8px] px-[8px]">
            <button class="edit-btn px-[10px] py-[5px] bg-blue-500 text-white rounded-[3px] text-[10px] mr-[5px]" data-id="${post.id}">Edit</button>
            <button class="delete-btn px-[10px] py-[5px] bg-red-500 text-white rounded-[3px] text-[10px]" data-id="${post.id}">Delete</button>
          </td>
        `;
      });
      addEventListenersToButtons();
    } catch (error) {
      console.error('Error fetching posts:', error);
      showStatus('Failed to fetch posts.', true);
    }
  };

  // Add event listeners to dynamically created buttons
  const addEventListenersToButtons = () => {
    document.querySelectorAll('.edit-btn').forEach(button => {
      button.onclick = (e) => editPost(e.target.dataset.id);
    });
    document.querySelectorAll('.delete-btn').forEach(button => {
      button.onclick = (e) => deletePost(e.target.dataset.id);
    });
  };

  // Auth status and login handling
  const checkAuth = async () => {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      if (data && data.loggedIn) {
        if (loginSection) loginSection.style.display = 'none';
        if (dashboardSection) dashboardSection.style.display = 'block';
        fetchPosts();
      } else {
        if (loginSection) loginSection.style.display = 'block';
        if (dashboardSection) dashboardSection.style.display = 'none';
      }
    } catch (e) {
      if (loginSection) loginSection.style.display = 'block';
      if (dashboardSection) dashboardSection.style.display = 'none';
    }
  };

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (loginError) loginError.style.display = 'none';
      const username = document.getElementById('login_username').value.trim();
      const password = document.getElementById('login_password').value;
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Login failed');
        }
        checkAuth();
      } catch (err) {
        if (loginError) {
          loginError.textContent = err.message;
          loginError.style.display = 'block';
        }
      }
    });
  }

  // Populate form for editing
  const editPost = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const { post } = await response.json();
      adminIdInput.value = post.id;
      adminTitleInput.value = post.title;
      adminDateInput.value = post.date;
      adminAuthorInput.value = post.author;
      adminHeroInput.value = post.hero;
      adminHeroPreview.src = post.hero;
      adminHeroPreview.style.display = post.hero ? 'block' : 'none';
      adminExcerptInput.value = post.excerpt;
      adminContentInput.value = Array.isArray(post.content) ? post.content.join('\n') : post.content;
      adminCategoriesInput.value = Array.isArray(post.categories) ? post.categories.join(', ') : post.categories;
      adminGalleryInput.value = Array.isArray(post.gallery) ? post.gallery.join(', ') : post.gallery;
      adminSubmitButton.textContent = 'Update';
    } catch (error) {
      console.error('Error fetching post for edit:', error);
      showStatus('Failed to load post for editing.', true);
    }
  };

  // Handle form submission (Create/Update)
  adminForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = adminIdInput.value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE_URL}/${id}` : API_BASE_URL;

    const payload = {
      title: adminTitleInput.value,
      date: adminDateInput.value,
      author: adminAuthorInput.value,
      hero: adminHeroInput.value,
      excerpt: adminExcerptInput.value,
      content: adminContentInput.value.split('\n').map(s => s.trim()).filter(Boolean),
      categories: adminCategoriesInput.value.split(',').map(s => s.trim()).filter(Boolean),
      gallery: adminGalleryInput.value.split(',').map(s => s.trim()).filter(Boolean),
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      showStatus(`Post ${id ? 'updated' : 'created'} successfully!`);
      adminForm.reset();
      adminHeroPreview.style.display = 'none';
      adminIdInput.value = ''; // Clear hidden ID
      adminSubmitButton.textContent = 'Save';
      fetchPosts(); // Refresh the list
    } catch (error) {
      console.error('Error saving post:', error);
      showStatus(`Failed to save post: ${error.message}`, true);
    }
  });

  // Handle delete operation
  const deletePost = async (id) => {
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      showStatus('Post deleted successfully!');
      fetchPosts(); // Refresh the list
    } catch (error) {
      console.error('Error deleting post:', error);
      showStatus(`Failed to delete post: ${error.message}`, true);
    }
  };

  // Handle form reset
  adminHeroUploadInput.addEventListener('change', async () => {
    const file = adminHeroUploadInput.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(UPLOAD_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      adminHeroInput.value = data.filePath;
      adminHeroPreview.src = data.filePath;
      adminHeroPreview.style.display = 'block';
      showStatus('Image uploaded successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      showStatus('Image upload failed.', true);
    }
  });

  // Handle form reset
  adminResetButton.addEventListener('click', () => {
    adminForm.reset();
    adminIdInput.value = '';
    adminSubmitButton.textContent = 'Save';
    adminHeroPreview.style.display = 'none';
    showStatus('Form reset.');
  });

  // Initial auth check when the page loads
  checkAuth();
});