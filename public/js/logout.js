document.addEventListener('DOMContentLoaded', () => {
    const logoutButton = document.getElementById('logoutButton');
    if (!logoutButton) return;
    logoutButton.addEventListener('click', async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST'
            });
            if (!response.ok) {
                throw new Error('Logout failed');
            }
            window.location.href = '/login.html';
        } catch (error) {
            console.error('Logout error:', error);
            alert('Unable to log out, please try again.');
        }
    });
});