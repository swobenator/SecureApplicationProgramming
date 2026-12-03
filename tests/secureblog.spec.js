
const { test, expect } = require('@playwright/test');

//Test 1 - Homepage loads correctly
test('Homepage displays SecureBlog and search functionality', async ({ page }) => {
    await page.goto('/');

    await expect(
        page.getByRole('heading', { name: 'Welcome to SecureBlog' })
    ).toBeVisible();

    await expect(page.locator('#searchForm')).toBeVisible();
});

//Test 2 - Guests cannot create blog posts
test('Unauthenticated users cannot create posts', async ({ request }) => {
    const response = await request.post('/api/posts', {
        data: {
            title: 'Guest Test Post',
            content: 'This post should not be created.'
        }
    });

    expect(response.status()).toBe(401);
});

//Test 3 - User can register, log in and create a post
test('User can register, log in and create a blog post', async ({ page }) => {

    const uniqueEmail = `playwright-${Date.now()}@example.com`;
    const postTitle = `Playwright Test Post ${Date.now()}`;

    // Open registration page
    await page.goto('/register.html');

    await page.locator('#displayName').fill('Playwright User');
    await page.locator('#email').fill(uniqueEmail);
    await page.locator('#password').fill('TestPassword123!');

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.locator('#registerMessage'))
        .toContainText('Account has been created successfully. You can now log in');

    //Open login page
    await page.goto('/login.html');

    await page.locator('#email').fill(uniqueEmail);
    await page.locator('#password').fill('TestPassword123!');

    await Promise.all([
        page.waitForURL('**/'),
        page.getByRole('button', { name: 'Login' }).click()
    ]);

    //Open create post page
    await page.goto('/create-post.html');

    await page.locator('#title').fill(postTitle);

    await page.locator('#content').fill(
        'This blog post was created using an automated Playwright test.'
    );

    await page.getByRole('button', { name: 'Publish Post' }).click();

    await expect(page.locator('#postMessage'))
        .toContainText('Blog post created successfully');

    //Verify that the post appears on the homepage
    await page.goto('/');

    await expect(page.getByText(postTitle, { exact: true }))
        .toBeVisible();
});
