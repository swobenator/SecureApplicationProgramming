# SecureBlog

## About

SecureBlog is a simple blogging website created for the Secure Application Programming project.

The project has two versions:

- **Insecure:** Contains security vulnerabilities for testing.
- **Secure:** Contains fixes for the vulnerabilities.

## Technologies Used

- Node.js
- Express.js
- SQLite3
- HTML, CSS and JavaScript
- Bootstrap

## How to Run

### 1. Download the project

Open PowerShell and run:

```bash
git clone https://github.com/swobenator/SecureApplicationProgramming.git
```

Go into the project folder:

```bash
cd SecureApplicationProgramming
```

### 2. Choose a version
For the secure version:
```bash
git checkout secure
```
For the insecure version:
```bash
git checkout insecure
```
### 3. Install dependencies

```bash
npm install
```

### 4. Set up the environment file

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into your `.env` file:

```env
SESSION_SECRET=your_generated_secret
```

### 5. Start the application

```bash
npm start
```

Open your browser and visit:

http://localhost:3000

The database will be created automatically when the application starts.

## Running Tests

Playwright is used to test the application.

Install the required browser:

```bash
npx playwright install chromium
```

Run the tests:

```bash
npm run test:e2e
```

## GitHub Branches

- `main` - Main project branch.
- `secure` - Secure version of the application.
- `insecure` - Vulnerable version of the application.
