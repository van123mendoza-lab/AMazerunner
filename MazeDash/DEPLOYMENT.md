# Deployment Guide

This guide helps you deploy your multiplayer maze racing game to free hosting platforms.

## Option 1: Railway (Recommended)
**Free tier: $5 credit monthly**

1. Export your code from Replit ("Export as zip")
2. Create a GitHub repository and upload the code
3. Go to [railway.app](https://railway.app) and sign up
4. Connect your GitHub repository
5. Railway will automatically detect it's a Node.js app and deploy
6. Your game will be live at `https://yourapp.railway.app`

## Option 2: Render
**Free tier: 750 hours/month (sleeps after 15min inactivity)**

1. Export code and upload to GitHub
2. Go to [render.com](https://render.com) and sign up
3. Create a new "Web Service"
4. Connect your GitHub repository
5. Render will use the `render.yaml` config file automatically
6. Your game will be live at `https://yourapp.onrender.com`

## Option 3: Glitch
**Free tier: Always on for 1000 hours/month**

1. Go to [glitch.com](https://glitch.com)
2. Create a new project
3. Upload your exported files
4. Glitch will automatically start your app
5. Your game will be live at `https://yourproject.glitch.me`

## Option 4: Vercel (For Static Version)
**Free tier: Generous limits**

1. Export code and upload to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Note: You'll need to modify for serverless functions (more complex)

## Files Included for Deployment

- `railway.toml` - Railway configuration
- `render.yaml` - Render configuration  
- `Procfile` - Heroku-style process file
- `README.md` - Complete project documentation

## What You Get

- **24/7 availability** (depending on platform limits)
- **Public URL** that works without keeping tabs open
- **SSL certificate** (HTTPS) automatically
- **Custom domain** support (on most platforms)

## Testing Your Deployment

1. Visit your deployed URL
2. Create a room and note the room code
3. Open an incognito/private window
4. Join the room with the code
5. Both players should see each other in the lobby
6. Start a game and test the multiplayer racing

## Troubleshooting

- **App won't start**: Check build logs for missing dependencies
- **WebSocket issues**: Ensure your hosting platform supports WebSockets
- **Performance**: Free tiers may have slower cold starts

Your game is designed to work out-of-the-box on all these platforms!