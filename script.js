const postForm = document.querySelector('#postForm');
const postText = document.querySelector('#postText');
const charCount = document.querySelector('#charCount');
const posts = document.querySelector('#posts');
const emptyState = document.querySelector('#emptyState');
const searchInput = document.querySelector('#searchInput');
const toast = document.querySelector('#toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

postText.addEventListener('input', () => {
  charCount.textContent = `${postText.value.length} / 280`;
});

postForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = postText.value.trim();
  if (!text) {
    postText.focus();
    showToast('Write something before sharing your post.');
    return;
  }

  const article = document.createElement('article');
  article.className = 'post card';
  article.dataset.category = 'for-you';

  const header = document.createElement('div');
  header.className = 'post-head';
  const avatar = document.createElement('span');
  avatar.className = 'avatar avatar-you';
  avatar.textContent = 'M';
  const person = document.createElement('div');
  person.className = 'person';
  const name = document.createElement('strong');
  name.textContent = 'Manisha';
  const meta = document.createElement('span');
  meta.textContent = '@manishasha · just now';
  person.append(name, meta);
  const more = document.createElement('button');
  more.className = 'more-button';
  more.setAttribute('aria-label', 'More post options');
  more.textContent = '···';
  header.append(avatar, person, more);

  const copy = document.createElement('p');
  copy.className = 'post-copy';
  copy.textContent = text;
  const actions = document.createElement('div');
  actions.className = 'post-actions';
  actions.innerHTML = '<button class="like-button" aria-pressed="false"><span>♡</span> <b>0</b> <span class="action-label">likes</span></button><button class="comment-button"><span>◯</span> 0 <span class="action-label">replies</span></button><button class="share-button" aria-label="Share post">↗ <span class="action-label">Share</span></button>';
  article.append(header, copy, actions);
  posts.prepend(article);
  postText.value = '';
  charCount.textContent = '0 / 280';
  applyFilters();
  showToast('Your post has been shared!');
});

posts.addEventListener('click', async (event) => {
  const like = event.target.closest('.like-button');
  if (like) {
    const liked = like.getAttribute('aria-pressed') === 'true';
    const count = like.querySelector('b');
    count.textContent = Number(count.textContent) + (liked ? -1 : 1);
    like.setAttribute('aria-pressed', String(!liked));
    like.classList.toggle('liked', !liked);
    like.querySelector('span').textContent = liked ? '♡' : '♥';
    return;
  }

  const share = event.target.closest('.share-button');
  if (share) {
    const text = share.closest('.post').querySelector('.post-copy').textContent;
    if (navigator.share) {
      try { await navigator.share({ title: 'A post on Loop', text }); }
      catch (error) { if (error.name !== 'AbortError') showToast('Could not open the share menu.'); }
    } else if (navigator.clipboard) {
      try { await navigator.clipboard.writeText(text); showToast('Post copied to clipboard.'); }
      catch { showToast('Sharing is not available in this browser.'); }
    } else {
      showToast('Sharing is not available in this browser.');
    }
  }

  const comment = event.target.closest('.comment-button');
  if (comment) showToast('Replies are a great next feature to build!');
});

document.querySelectorAll('.follow-button').forEach((button) => {
  button.addEventListener('click', () => {
    const following = button.classList.toggle('following');
    button.textContent = following ? 'Following' : 'Follow';
    showToast(following ? 'You are now following this person.' : 'Unfollowed.');
  });
});

let activeFeed = 'for-you';
document.querySelectorAll('.feed-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    activeFeed = tab.dataset.feed;
    document.querySelectorAll('.feed-tab').forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-selected', String(selected));
    });
    applyFilters();
  });
});

searchInput.addEventListener('input', applyFilters);
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;
  posts.querySelectorAll('.post').forEach((post) => {
    const matchesFeed = activeFeed === 'for-you' || post.dataset.category === 'following';
    const matchesSearch = !query || post.textContent.toLowerCase().includes(query);
    const visible = matchesFeed && matchesSearch;
    post.hidden = !visible;
    if (visible) visibleCount += 1;
  });
  emptyState.hidden = visibleCount > 0;
}

document.querySelectorAll('.nav-link, .more-button').forEach((button) => {
  button.addEventListener('click', (event) => {
    if (button.classList.contains('more-button')) {
      event.preventDefault();
      showToast('Post options can be added as a next step.');
      return;
    }
    const href = button.getAttribute('href');
    if (href && href !== '#home') {
      event.preventDefault();
      showToast(`${button.textContent.trim()} is a placeholder for now.`);
    }
  });
});
