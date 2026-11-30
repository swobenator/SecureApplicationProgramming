
const createPostForm = document.getElementById('createPostForm');
const postMessage = document.getElementById('postMessage');

createPostForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();

    try {
        const response = await fetch('/api/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                content
            })
        });
        const data = await response.json();

        postMessage.textContent = data.message;

        if (response.ok) {
            postMessage.style.color = 'green';
            createPostForm.reset();
        } else {
            postMessage.style.color = 'red';
        }

    } catch (error) {
        console.error('Post creation error:', error);
        postMessage.textContent =
            'Unable to create post. Please try again';
        postMessage.style.color = 'red';
    }
});
