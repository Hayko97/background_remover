# BGRemover — AI Background Removal

A full-stack web app that removes image backgrounds instantly using AI.  
**Backend:** Django + rembg (U2Net AI model) · **Frontend:** React.js with a modern light UI.

---

## Project Structure

```
background_remover/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── backend/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   └── urls.py
│   └── api/
│       ├── __init__.py
│       ├── urls.py
│       └── views.py
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── App.js
        └── App.css
```

---

## Requirements

- Python 3.9+
- Node.js 18+ & npm

---

## Setup & Run

### 1. Backend (Django)

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the Django server
python manage.py runserver
```

The backend will be available at **http://localhost:8000**.

> **Note:** On first use, `rembg` will automatically download the U2Net model (~170 MB). This happens once and is cached locally.

---

### 2. Frontend (React)

Open a new terminal tab:

```bash
cd frontend

# Install dependencies
npm install

# Start the React dev server
npm start
```

The app will open at **http://localhost:3000**.

---

## Usage

1. Open **http://localhost:3000** in your browser.
2. Drag & drop an image onto the upload zone, or click to browse.
3. Wait a few seconds for the AI to process the image.
4. View the side-by-side comparison of the original and result.
5. Click **Download PNG** to save the transparent image.

### Supported formats
- JPEG / JPG
- PNG
- WebP
- Max file size: **20 MB**

---

## API Endpoint

| Method | URL | Description |
|--------|-----|-------------|
| `POST` | `/api/remove-background/` | Upload image, returns base64 PNG |

**Request:** `multipart/form-data` with field `image`  
**Response:**
```json
{
  "image": "data:image/png;base64,...",
  "filename": "photo_no_bg.png"
}
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Model | [rembg](https://github.com/danielgatis/rembg) (U2Net) |
| Backend | Django 4.2, Django REST Framework |
| Frontend | React 18, react-dropzone, axios |
| Styling | Pure CSS with CSS custom properties |
