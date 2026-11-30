
const editPostForm = document.getElementById('editPostForm');
const editMessage = document.getElementById('editMessage');

const urlParams = new URLSearchParams(window.location.search);
const postId = urlParams.get('id');

//load the exisiting post content/information
async function loadPost() {
    if (!postId || !/^[1-9]\d*$/.test(postId)) {
        editMessage.textContent = 'Invalid post ID.';
        editPostForm.hidden = true;
        return;
    }
    try {
        const response = await fetch(`/api/posts/${encodeURIComponent(postId)}`);
        const post = await response.json();

        if (!response.ok) {
            throw new Error(post.message || 'Unable to retrieve post.');
        }
        document.getElementById('title').value = post.title;
        document.getElementById('content').value = post.content;

    } catch (error) {
        console.error('Load post error:', error);
        editMessage.textContent = error.message;
        editPostForm.hidden = true;
    }
}

//submit the edited post
editPostForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();

    try {
        const response = await fetch(`/api/posts/${encodeURIComponent(postId)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                content
            })
        });

        const data = await response.json();
        editMessage.textContent = data.message;

        if (response.ok) {
            editMessage.style.color = 'green';
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            editMessage.style.color = 'red';
        }
    } catch (error) {
        console.error('Edit post error:', error);
        editMessage.textContent = 'Unable to update post.';
        editMessage.style.color = 'red';
    }
});

loadPost();
