# Publish Storm Camp With GitHub Pages

This is the simplest way to give your friends one link they can click.

## What you need

- A free GitHub account
- This `Storm Camp` folder on your computer

## Step 1: Make a new GitHub repository

1. Sign in to GitHub.
2. Click `New repository`.
3. Name it something like `storm-camp`.
4. Leave it as a public repository if you want the easiest sharing.
5. Click `Create repository`.

## Step 2: Upload this project

Upload the full contents of this folder:

- `index.html`
- `styles.css`
- `src/`
- `assets/`
- `docs/`
- `.nojekyll`

You can do this in GitHub's web interface with `Add file` -> `Upload files`.

## Step 3: Turn on GitHub Pages

1. Open your repository on GitHub.
2. Click `Settings`.
3. Click `Pages`.
4. Under `Build and deployment`, choose:
   - `Source`: `Deploy from a branch`
   - `Branch`: `main`
   - `Folder`: `/ (root)`
5. Click `Save`.

GitHub will give you a live site URL a minute or two later.

It will look something like:

`https://your-github-name.github.io/storm-camp/`

## Step 4: Share it

Send that link to your friends.

They can open it on:

- desktop
- laptop
- phone
- tablet

## Updating the game later

When you want to update the game:

1. Upload the changed files to the same GitHub repository.
2. Wait a minute.
3. Refresh the same link.

## If you want an easier custom-looking link later

After this works, we can also set it up on:

- Netlify
- Vercel

Those are also easy, but GitHub Pages is the best first step because it is very simple for a static game like this.

