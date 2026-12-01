const postsContainer = document.getElementById('postsContainer');
const postsMessage = document.getElementById('postsMessage');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');


async function loadPosts(searchTerm = ''){
    postsContainer.replaceChildren();
    postsMessage.textContent = 'Loading posts...';

    try{
        const url = new URL('/api/posts', window.location.origin);

        if(searchTerm){
            url.searchParams.set('search', searchTerm);
        }

        const response = await fetch(url);

        if(!response.ok){
            throw new Error('Unable to retrieve posts')
        }

        const posts = await response.json();

        postsMessage.textContent = '';

        if(posts.length === 0){
            postsMessage.textContent = 'No blog posts found.';
            return;
        }

        posts.forEach(post => {
            //create a card for each blog post(with the help of bootstrap)
            const column = document.createElement('div');
            column.className = 'col-md-6 col-lg-4';

            const card = document.createElement('div');
            card.className = 'card h-100 shadow-sm';

            const cardBody = document.createElement('div');
            cardBody.className = 'card-body'

            const title = document.createElement('h5');
            title.className = 'card-title';

            const content = document.createElement('p');
            content.className = 'card-text';

            //display user submitted content as text rather than HTML to prevent 
            //stored XSS
            title.textContent = post.title;
            content.textContent = post.content;

            const author = document.createElement('small');
            author.className = 'text-muted';
            author.textContent = `Posted by ${post.display_name}`;

            const date = document.createElement('small');
            date.className = 'text-muted d-block mt-2';
            date.textContent = `Created: ${post.created_at}`;

            //add an edit button
            const editButton = document.createElement('a');
            editButton.href = `/edit-post.html?id=${encodeURIComponent(post.post_id)}`;
            editButton.className = 'btn btn-outline-primary btn-sm mt-3 me-2';
            editButton.textContent = 'Edit';

            //add a delete button
            const deleteButton = document.createElement('button');
            deleteButton.className = 'btn btn-outline-danger btn-sm mt-3';
            deleteButton.textContent = 'Delete';

            deleteButton.addEventListener('click', async () => {
                const confirmed = confirm('Are you sure you want to delete this post?');

                if (!confirmed) return;

                try {
                    const response = await fetch(`/api/posts/${encodeURIComponent(post.post_id)}`, {
                        method: 'DELETE'
                    });
                    const data = await response.json();
                    if (!response.ok) {
                        alert(data.message);
                        return;
                    }
                    loadPosts(searchTerm);

                } catch (error) {
                    console.error('Delete post error:', error);
                    alert('Unable to delete post.');
                }
            });

            cardBody.append(title, content,author, date, editButton, deleteButton);
            card.appendChild(cardBody);
            column.appendChild(card);

            postsContainer.appendChild(column);
        });
        
    }catch(error){
        console.error('Error loading posts:', error);
        postsMessage.textContent = 'Unable to load blog posts'
    }
}

//handle search submissions
searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    loadPosts(searchInput.value.trim());
});

//Display URL fragment content securely
function displayDomMessage(){
    const fragment = window.location.hash.substring(1);
    const domMessage = document.getElementById('domMessage');

    if(!domMessage) return;

    if(!fragment){
        domMessage.textContent = '';
        return;
    }
    const input = decodeURIComponent(fragment);

    //Using textContent instead of innerHTML to prevent DOM based XSS
    domMessage.textContent = `Search input: ${input}`;
}

displayDomMessage();

loadPosts();