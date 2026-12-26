# Mini Social Post App

A simple social feed inspired by the TaskPlanet Social page. Users can sign up, log in, post text and/or images, browse a public feed, and like or comment on any post.

## Tech stack

- **Frontend:** React (Vite) + Material UI
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose), two collections: `users` and `posts`
- **Images:** Cloudinary, uploaded by the backend (multer + signed server-side credentials)
- **Auth:** JWT + bcrypt, validation with Joi, helmet and rate limiting

## Features

- Signup and login with email and password
- Create a post with text, up to 4 images, or both
- Public feed with username, content, like count and comment count
- Like / unlike and comment, with usernames saved on the post
- Instant UI updates for likes and comments (optimistic updates with rollback)
- Pagination ("Load more") and feed filters: All posts, Most liked, Most commented
- Responsive layout, image viewer, loading / empty / error states

## Project structure

```
backend/
  server.js                  Starts the server: connects DB, listens, graceful shutdown
  app.js                     Builds the Express app: security headers, CORS, rate limit, routes, error handling
  config/
    env.js                   Loads .env and fails fast if a required variable is missing
    db.js                    MongoDB connection
    cloudinary.js            Cloudinary client (credentials from .env)
  models/
    User.js                  users collection (hashed password, role)
    Post.js                  posts collection (likes and comments embedded)
  routes/
    authRoutes.js            /api/auth/*   (the middleware pipeline per endpoint)
    postRoutes.js            /api/posts/*
  controllers/
    authController.js       signup, login, getMe
    postController.js       getPosts, createPost, toggleLike, addComment, deletePost, deleteComment
  middleware/
    authentication.js        isLoggedIn: verifies the JWT and loads the user
    authorization.js         isPostOwner, isCommentAuthor: who may modify what
    validate.js              validate(schema), validateObjectId(...)
    upload.js                multer: image-only, 5 MB each, max 4 files, kept in memory
    notFound.js              404 for unknown routes
    errorHandler.js          one place that turns every error into a JSON response
  validators/
    authSchemas.js           Joi schemas for signup and login
    postSchemas.js           Joi schemas for posts and comments
  utils/
    ExpressError.js          error class with an HTTP status code
    catchAsync.js            forwards async errors to the error handler
    cloudinaryUpload.js      uploadImages / deleteImages (folder: mini-social, cleanup on failure)
frontend/   React app (pages, components, context)
```

### Request flow

`route -> isLoggedIn (authentication) -> upload (files) -> validate (input) -> isPostOwner (authorization) -> controller -> errorHandler`

## Data model

- `users`: `username`, `email`, `password` (hashed), `role` (`user` or `admin`)
- `posts`: `author { userId, username }`, `text`, `images[]`, `likes[]` (usernames), `comments[] { username, text, createdAt }`

## API

| Method | Route                                | Auth                                | Description                                                          |
| ------ | ------------------------------------ | ----------------------------------- | -------------------------------------------------------------------- |
| POST   | `/api/auth/signup`                   | No                                  | Create account                                                       |
| POST   | `/api/auth/login`                    | No                                  | Log in                                                               |
| GET    | `/api/auth/me`                       | Yes                                 | Current user                                                         |
| GET    | `/api/posts?page=&limit=&sort=`      | No                                  | Public feed (`sort`: latest, liked, commented)                       |
| POST   | `/api/posts`                         | Yes                                 | Create post (`multipart/form-data`: `text` + up to 4 `images` files) |
| PUT    | `/api/posts/:id/like`                | Yes                                 | Toggle like                                                          |
| POST   | `/api/posts/:id/comment`             | Yes                                 | Add comment                                                          |
| DELETE | `/api/posts/:id`                     | Owner or admin                      | Delete post (its Cloudinary images are removed too)                  |
| DELETE | `/api/posts/:id/comments/:commentId` | Comment author, post owner or admin | Delete comment                                                       |

Errors always look like `{ "message": "..." }` with the right status code (400 validation, 401 not logged in, 403 not allowed, 404 not found, 409 duplicate).

## Run locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET and the three Cloudinary values
npm run dev
```

### 2. Cloudinary (for image upload)

1. Create a free account at cloudinary.com.
2. Dashboard / Settings > API Keys: copy the **Cloud name**, **API Key** and **API Secret**.
3. Put them in `backend/.env` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
   The secret stays on the server and must never be committed or placed in the frontend.

Uploaded images are stored in the `mini-social` folder.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # only needs VITE_API_URL
npm run dev
```

Open http://localhost:5173

## Deployment

- **Database:** MongoDB Atlas free cluster. Create a database user and allow network access from `0.0.0.0/0`.
- **Backend (Render):** New Web Service, root directory `backend`, build command `npm install`, start command `node server.js`. Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL), `NODE_ENV=production`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **Frontend (Vercel or Netlify):** root directory `frontend`, build command `npm run build`, output directory `dist`. Environment variable: `VITE_API_URL` (`https://<your-render-app>.onrender.com/api`).

Note: Render's free tier sleeps when idle, so the first request after a break can take up to a minute.

## Live links

- Frontend: https://mini-social-app-virid.vercel.app
- Backend: https://mini-social-app-4dzm.onrender.com
