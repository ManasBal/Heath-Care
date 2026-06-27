# 🏥 Smart Healthcare Hub

> **Production-ready MERN Stack Healthcare Application**
> Your complete healthcare solution — Find hospitals, book appointments, locate pharmacies, and access emergency services.

![Smart Healthcare Hub](https://img.shields.io/badge/MERN-Stack-0ea5e9?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-1.0.0-purple?style=for-the-badge)

---

## 🌟 Features

### 🏥 Hospital Management
- List hospitals with bed availability, ICU beds, emergency services
- Contact information, Google Maps integration, directions
- Real-time bed availability tracking

### 👨‍⚕️ Doctor Management
- Doctor profiles with specializations, experience, fees
- Appointment slot management
- Online and in-person consultations

### 📅 Appointment Booking
- Book appointments online with real-time slot availability
- Appointment history, status tracking
- Email confirmations

### 💊 Pharmacy Directory
- Nearby pharmacies with contact info
- Home delivery availability
- Open 24/7 filter

### 🚑 Ambulance Services
- List ambulance contacts
- Multiple ambulance types (Basic, Advanced, ICU, Neonatal)
- 108 National Ambulance direct calling

### 🆘 Emergency Module
- One-click calling for Ambulance (108), Police (100), Fire (101)
- SOS functionality
- Emergency contact directory
- First aid guides

### 🤖 AI Healthcare Chatbot
- Powered by OpenAI GPT
- Hospital & doctor recommendations
- Symptom assistance
- Appointment guidance

### 🔍 Global Search
- Search hospitals, doctors, pharmacies, ambulances
- Instant results with filters

### ⭐ Reviews & Ratings
- Rate hospitals, doctors, pharmacies
- Detailed aspect ratings
- Admin moderation

### ✏️ User Contributions
- Submit hospitals, doctors, pharmacies
- Admin approval workflow
- Track submission status

### ⚙️ Admin Dashboard
- Complete analytics with Recharts
- User, hospital, doctor management
- Contribution review & approval
- Emergency contacts management

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Frontend | React.js, Tailwind CSS, Redux Toolkit, React Query |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| Storage | Cloudinary |
| Maps | Google Maps API |
| AI | OpenAI GPT |
| Email | Nodemailer |
| Charts | Recharts |
| Deployment | Vercel (Frontend), Render (Backend) |

---

## 📁 Project Structure

```
smart-healthcare-hub/
├── client/                     # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Navbar, Footer, Modal, etc.
│   │   │   ├── chatbot/        # AI Chatbot
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── admin/          # Admin Panel Pages
│   │   │   ├── public/         # Public Pages
│   │   │   ├── user/           # User Dashboard Pages
│   │   │   └── auth/           # Auth Pages
│   │   ├── store/              # Redux Store & Slices
│   │   ├── services/           # API Service Layer
│   │   ├── hooks/              # Custom React Hooks
│   │   ├── utils/              # Helpers & Constants
│   │   ├── layouts/            # Layout Components
│   │   └── routes/             # React Router Config
│   └── package.json
│
├── server/                     # Node.js Backend
│   ├── config/
│   │   ├── database.js         # MongoDB connection
│   │   ├── cloudinary.js       # Cloudinary config
│   │   └── seedData.js         # Database seeder
│   ├── controllers/            # Request handlers
│   ├── middleware/             # Auth, error, validation
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # Express routes
│   ├── utils/                  # Logger, email, helpers
│   ├── app.js                  # Express app
│   └── server.js               # Entry point
│
└── package.json                # Root package.json
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- OpenAI API key
- Google Maps API key (optional)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/smart-healthcare-hub.git
cd smart-healthcare-hub
npm run install:all
```

### 2. Configure Environment Variables

**Server** (`server/.env`):
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_minimum_32_chars
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=Smart Healthcare Hub <noreply@shh.com>
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
OPENAI_API_KEY=sk-...
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_MAPS_API_KEY=your_key
VITE_APP_NAME=Smart Healthcare Hub
```

### 3. Seed Database

```bash
cd server
npm run seed
```

This creates:
- **Admin**: admin@smarthealthcarehub.com / Admin@123456
- **Test User**: patient@test.com / Test@12345
- Sample hospitals, doctors, pharmacies, ambulances, emergency contacts

### 4. Run Development

```bash
# From root directory
npm run dev

# Or separately:
npm run server     # Backend on :5000
npm run client     # Frontend on :5173
```

---

## 🌐 Deployment

### Frontend → Vercel

```bash
cd client
npm run build
# Deploy dist/ to Vercel
# Set VITE_API_URL to your Render backend URL
```

### Backend → Render

1. Connect GitHub repo to Render
2. Set environment variables from `server/.env.example`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Health check: `/health`

### Database → MongoDB Atlas

1. Create free cluster on MongoDB Atlas
2. Whitelist all IPs (0.0.0.0/0) for Render
3. Copy connection string to `MONGO_URI`

---

## 🔐 Authentication

### Roles & Permissions

| Role | Permissions |
|------|-------------|
| `user` | Browse, book appointments, write reviews, contribute |
| `doctor` | Manage own profile, view appointments |
| `hospital_manager` | Manage hospital, update beds |
| `pharmacy_owner` | Manage pharmacy listing |
| `admin` | Full system access |

### API Authentication
All protected routes require:
```
Authorization: Bearer <jwt_token>
```

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api/v1
```

### Auth Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Get current user |
| POST | `/auth/forgot-password` | Send reset email |
| PATCH | `/auth/reset-password/:token` | Reset password |
| GET | `/auth/verify-email/:token` | Verify email |

### Hospital Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/hospitals` | Get all hospitals (with filters) |
| GET | `/hospitals/:id` | Get hospital by ID |
| GET | `/hospitals/nearby?lat=&lng=&radius=` | Get nearby hospitals |
| POST | `/hospitals` | Create hospital (Admin/Manager) |
| PUT | `/hospitals/:id` | Update hospital |
| PATCH | `/hospitals/:id/beds` | Update bed count |

### Doctor Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/doctors` | Get all doctors (with filters) |
| GET | `/doctors/:id` | Get doctor by ID |
| GET | `/doctors/:id/slots?date=` | Get available slots |
| GET | `/doctors/specializations` | Get all specializations |
| POST | `/doctors` | Create doctor (Admin/Doctor) |

### Appointment Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/appointments` | Book appointment |
| GET | `/appointments/my` | Get my appointments |
| GET | `/appointments/:id` | Get appointment details |
| PATCH | `/appointments/:id/cancel` | Cancel appointment |

### Search
```
GET /search?q=cardiology&type=doctor
```

### AI Chatbot
```
POST /chatbot
Body: { message: "Find me a cardiologist", history: [] }
```

### Emergency
```
GET /emergency/contacts
POST /emergency/ambulance-request
```

---

## 🔒 Security Features

- ✅ JWT Authentication with HTTP-only cookies
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ Rate limiting (100 req/15min global, 20 req/15min auth)
- ✅ Helmet.js security headers
- ✅ CORS with whitelist
- ✅ MongoDB injection prevention (mongo-sanitize)
- ✅ XSS protection
- ✅ HTTP Parameter Pollution (HPP) protection
- ✅ Input validation with Joi
- ✅ Email verification for new accounts
- ✅ Token expiry and rotation

---

## 📊 Database Schema

### Collections
- **users** — Patient, doctor, admin accounts
- **hospitals** — Hospital listings with beds, services
- **doctors** — Doctor profiles with time slots
- **pharmacies** — Pharmacy listings with delivery info
- **ambulances** — Ambulance services
- **appointments** — Bookings with prescriptions
- **reviews** — Ratings for hospitals/doctors/pharmacies
- **emergencycontacts** — Emergency numbers directory
- **contributions** — User-submitted entries pending approval

---

## 🧪 Test Credentials

After running seed:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smarthealthcarehub.com | Admin@123456 |
| Patient | patient@test.com | Test@12345 |

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

## 🙏 Acknowledgments

Built with ❤️ for improving healthcare accessibility.
- OpenAI for AI capabilities
- MongoDB Atlas for cloud database
- Cloudinary for image storage
- React, Node.js, and the open-source community

---

**Smart Healthcare Hub** — *Your Health, Our Priority* 🏥
