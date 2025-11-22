// DOM Elements
const authScreen = document.getElementById('authScreen');
const appScreen = document.getElementById('appScreen');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const authTabs = document.querySelectorAll('.auth-tab');
const welcomeUser = document.getElementById('welcomeUser');
const userAvatar = document.getElementById('userAvatar');
const themeToggle = document.getElementById('themeToggle');
const logoutBtn = document.getElementById('logoutBtn');
const postInput = document.getElementById('postInput');
const imageUrlInput = document.getElementById('imageUrlInput');
const postBtn = document.getElementById('postBtn');
const searchInput = document.getElementById('searchInput');
const sortBtns = document.querySelectorAll('.sort-btn');
const postsFeed = document.getElementById('postsFeed');
const emojiBtns = document.querySelectorAll('.emoji-btn');
const deleteModal = document.getElementById('deleteModal');
const confirmDelete = document.getElementById('confirmDelete');
const cancelDelete = document.getElementById('cancelDelete');

// App State
let currentUser = null;
let users = [];
let posts = [];
let currentSort = 'latest';
let postToDelete = null;

// Initialize the app
function init() {
    // Load data from localStorage
    loadFromLocalStorage();
    
    // Check if user is logged in (localStorage auto-login as per PDF)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            showAppScreen();
        } catch (e) {
            console.error('Error parsing saved user:', e);
            showAuthScreen();
        }
    } else {
        showAuthScreen();
    }

    // Set up event listeners
    setupEventListeners();
    
    // Render posts
    renderPosts();
}

// Load data from localStorage
function loadFromLocalStorage() {
    try {
        const savedUsers = localStorage.getItem('users');
        const savedPosts = localStorage.getItem('posts');
        
        users = savedUsers ? JSON.parse(savedUsers) : [];
        posts = savedPosts ? JSON.parse(savedPosts) : [];
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        users = [];
        posts = [];
    }
}

// Save data to localStorage
function saveToLocalStorage() {
    try {
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('posts', JSON.stringify(posts));
    } catch (e) {
        console.error('Error saving to localStorage:', e);
    }
}

// Set up event listeners
function setupEventListeners() {
    // Auth tabs
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            switchAuthTab(tabName);
        });
    });

    // Login form
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        handleLogin(email, password);
    });

    // Signup form
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        handleSignup(name, email, password);
    });

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Logout button
    logoutBtn.addEventListener('click', handleLogout);

    // Post button
    postBtn.addEventListener('click', createPost);

    // Search input
    searchInput.addEventListener('input', filterPosts);

    // Sort buttons
    sortBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sortType = btn.getAttribute('data-sort');
            changeSort(sortType);
        });
    });

    // Emoji buttons
    emojiBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const emoji = btn.getAttribute('data-emoji');
            insertEmoji(emoji);
        });
    });

    // Delete modal buttons
    confirmDelete.addEventListener('click', deletePost);
    cancelDelete.addEventListener('click', () => {
        deleteModal.classList.remove('show');
    });

    // Real-time validation for forms
    setupFormValidation();
}

// Setup real-time form validation
function setupFormValidation() {
    // Login form validation
    document.getElementById('loginEmail').addEventListener('input', () => {
        hideError('loginEmail');
    });
    
    document.getElementById('loginPassword').addEventListener('input', () => {
        hideError('loginPassword');
    });

    // Signup form validation
    document.getElementById('signupName').addEventListener('input', () => {
        hideError('signupName');
    });
    
    document.getElementById('signupEmail').addEventListener('input', () => {
        hideError('signupEmail');
    });
    
    document.getElementById('signupPassword').addEventListener('input', () => {
        hideError('signupPassword');
    });
}

// Auth functions
function switchAuthTab(tabName) {
    // Remove active class from all tabs
    authTabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Add active class to clicked tab
    authTabs.forEach(tab => {
        if (tab.getAttribute('data-tab') === tabName) {
            tab.classList.add('active');
        }
    });

    // Show corresponding form
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    
    const activeForm = document.getElementById(`${tabName}Form`);
    if (activeForm) {
        activeForm.classList.add('active');
    }
}

function handleLogin(email, password) {
    // Validate inputs
    if (!validateEmail(email)) {
        showError('loginEmail', 'Please enter a valid email address');
        return;
    }
    if (!validatePassword(password)) {
        showError('loginPassword', 'Password must be at least 6 characters');
        return;
    }

    // Clear any errors
    hideError('loginEmail');
    hideError('loginPassword');

    // Check if user exists
    const existingUser = users.find(user => user.email === email);
    
    if (existingUser) {
        // User exists, check password
        if (existingUser.password === password) {
            // Login successful
            currentUser = {
                id: existingUser.id,
                name: existingUser.name,
                email: existingUser.email,
                avatar: existingUser.avatar
            };
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showAppScreen();
            loginForm.reset();
            showNotification(`Welcome back, ${existingUser.name}!`);
        } else {
            showError('loginPassword', 'Invalid password');
        }
    } else {
        showError('loginEmail', 'No account found with this email. Please sign up first.');
    }
}

function handleSignup(name, email, password) {
    // Validate inputs
    if (!validateName(name)) {
        showError('signupName', 'Please enter your full name');
        return;
    }
    if (!validateEmail(email)) {
        showError('signupEmail', 'Please enter a valid email address');
        return;
    }
    if (!validatePassword(password)) {
        showError('signupPassword', 'Password must be at least 6 characters');
        return;
    }

    // Check if email already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        showError('signupEmail', 'An account with this email already exists. Please login instead.');
        return;
    }

    // Clear any errors
    hideError('signupName');
    hideError('signupEmail');
    hideError('signupPassword');

    // Create new user with unique ID
    const newUser = {
        id: Date.now().toString(),
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: password,
        avatar: name.trim().charAt(0).toUpperCase(),
        createdAt: new Date().toISOString()
    };
    
    // Add to users array and save to localStorage
    users.push(newUser);
    saveToLocalStorage();
    
    // Set as current user and login automatically
    currentUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar
    };
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showAppScreen();
    
    // Reset form
    signupForm.reset();
    
    // Show success message
    showNotification(`Welcome to Connectify, ${name}! Your account has been created successfully.`);
}

function handleLogout() {
    // Remove user from localStorage
    localStorage.removeItem('currentUser');
    currentUser = null;
    showAuthScreen();
    
    // Reset any form data
    loginForm.reset();
    signupForm.reset();
    
    showNotification('You have been logged out successfully.');
}

function showAuthScreen() {
    authScreen.style.display = 'block';
    appScreen.classList.add('hidden');
}

function showAppScreen() {
    authScreen.style.display = 'none';
    appScreen.classList.remove('hidden');
    
    // Update UI with user info
    if (currentUser) {
        welcomeUser.textContent = `Welcome, ${currentUser.name}`;
        userAvatar.textContent = currentUser.avatar;
    }
    
    // Check for saved theme
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

// Validation functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function validateName(name) {
    return name.trim().length >= 2;
}

function showError(element, message) {
    const errorElement = document.getElementById(element + 'Error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function hideError(element) {
    const errorElement = document.getElementById(element + 'Error');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    const backgroundColor = type === 'error' ? 'var(--danger)' : 'var(--primary)';
    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: var(--shadow);
        z-index: 1000;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Theme functions
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('darkMode', 'true');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        localStorage.setItem('darkMode', 'false');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

// Post functions
function createPost() {
    if (!currentUser) {
        showNotification('Please login to create posts.', 'error');
        return;
    }

    const content = postInput.value.trim();
    const imageUrl = imageUrlInput.value.trim();
    
    if (!content) {
        showNotification('Please enter some content for your post!', 'error');
        return;
    }
    
    const newPost = {
        id: Date.now().toString(),
        userId: currentUser.id,
        user: currentUser.name,
        avatar: currentUser.avatar,
        content: content,
        imageUrl: imageUrl,
        timestamp: new Date().toISOString(),
        likes: 0,
        liked: false
    };
    
    posts.unshift(newPost);
    saveToLocalStorage();
    renderPosts();
    
    // Clear inputs
    postInput.value = '';
    imageUrlInput.value = '';
    postInput.focus();
    
    showNotification('Your post has been published!');
}

function likePost(postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        if (post.liked) {
            post.likes--;
            post.liked = false;
        } else {
            post.likes++;
            post.liked = true;
        }
        saveToLocalStorage();
        renderPosts();
    }
}

function showDeleteModal(postId) {
    postToDelete = postId;
    deleteModal.classList.add('show');
}

function deletePost() {
    if (postToDelete) {
        posts = posts.filter(p => p.id !== postToDelete);
        saveToLocalStorage();
        renderPosts();
        deleteModal.classList.remove('show');
        postToDelete = null;
        showNotification('Post deleted successfully!');
    }
}

function filterPosts() {
    renderPosts();
}

function changeSort(sortType) {
    currentSort = sortType;
    
    // Update active button
    sortBtns.forEach(btn => {
        if (btn.getAttribute('data-sort') === sortType) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderPosts();
}

function insertEmoji(emoji) {
    postInput.value += emoji;
    postInput.focus();
}

// Render functions
function renderPosts() {
    let filteredPosts = [...posts];
    
    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredPosts = filteredPosts.filter(post => 
            post.content.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply sorting
    switch(currentSort) {
        case 'latest':
            filteredPosts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            break;
        case 'oldest':
            filteredPosts.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            break;
        case 'popular':
            filteredPosts.sort((a, b) => b.likes - a.likes);
            break;
    }
    
    // Render posts
    if (filteredPosts.length === 0) {
        postsFeed.innerHTML = `
            <div class="no-posts">
                <i class="far fa-comments"></i>
                <h3>No posts found</h3>
                <p>${searchTerm ? 'Try adjusting your search' : 'Be the first to share something!'}</p>
            </div>
        `;
        return;
    }
    
    postsFeed.innerHTML = filteredPosts.map(post => `
        <div class="card post" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-user">
                    <div class="post-avatar">${post.avatar}</div>
                    <div class="post-info">
                        <h3>${post.user}</h3>
                        <div class="post-time">
                            <i class="far fa-clock"></i> ${formatDateTime(post.timestamp)}
                        </div>
                    </div>
                </div>
                <div class="post-options">
                    <button class="options-btn">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                    <div class="options-menu">
                        <div class="option-item delete" onclick="showDeleteModal('${post.id}')">
                            <i class="fas fa-trash"></i> Delete Post
                        </div>
                    </div>
                </div>
            </div>
            <div class="post-content">${post.content}</div>
            ${post.imageUrl ? `<img src="${post.imageUrl}" class="post-image" alt="Post image" onerror="this.style.display='none'">` : ''}
            <div class="post-actions-bar">
                <button class="action-btn ${post.liked ? 'liked' : ''}" onclick="likePost('${post.id}')">
                    <i class="fas fa-heart"></i> <span>${post.likes}</span>
                </button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to options buttons
    document.querySelectorAll('.options-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const menu = e.currentTarget.nextElementSibling;
            document.querySelectorAll('.options-menu').forEach(m => {
                if (m !== menu) m.classList.remove('show');
            });
            menu.classList.toggle('show');
        });
    });
    
    // Close options menus when clicking elsewhere
    document.addEventListener('click', () => {
        document.querySelectorAll('.options-menu').forEach(menu => {
            menu.classList.remove('show');
        });
    });
}

// Format date and time for display - Shows actual date instead of "Today"/"Yesterday"
function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    
    // Always show full date with time
    return `${formatDate(date)} at ${formatTime(date)}`;
}

// Format time in 12-hour format
function formatTime(date) {
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${minutes} ${ampm}`;
}

// Format date as "Month Day, Year"
function formatDate(date) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    
    const month = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    
    return `${month} ${day}, ${year}`;
}

// Initialize the app
init();