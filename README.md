# BookBridge — Give a Book, Share Knowledge

A community book-sharing MERN application built for our university Community Service Project. Donors list unused textbooks, guides, and literature for **free**, and students discover nearby books filtered by Class/Grade, Education Board, Subject, and neighborhood distance.

## Folder Structure

- `client/` — React (Vite), Tailwind CSS, Framer Motion, React Router, Axios, Lucide React, Leaflet + OpenStreetMap
- `server/` — Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Multer & Cloudinary

## Quick Start

### 1. Configure Environment Variables

In `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bookbridge
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```
*(Optional: add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — if left empty, uploaded covers are stored locally in `server/uploads/`.)*

### 2. Seed Sample Data (Optional)

```bash
cd server
npm run seed
```

Demo accounts created by the seed script:
- **Admin:** `admin@bookbridge.org` / `password123`
- **Donor:** `hamza@bookbridge.org` / `password123`

### 3. Start Backend & Frontend

```bash
# Terminal 1 (Backend)
cd server
npm run dev

# Terminal 2 (Frontend)
cd client
npm run dev
```
