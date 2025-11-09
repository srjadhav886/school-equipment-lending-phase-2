# Equipment Lending Portal



## Features

### Core Features
- **User Authentication**: Login/signup with role-based access control
- **Equipment Management**: Add, edit, delete, and track equipment
- **Borrowing System**: Request equipment with date conflict prevention
- **Approval Workflow**: Staff/Admin approve, issue, and track returns
- **Dashboard**: Browse, search, and filter available equipment
- **Responsive Design**: Modern UI inspired by Netflix

### User Roles
- **Student**: Browse equipment and make borrowing requests
- **Staff**: Approve requests, issue equipment, track returns
- **Admin**: Full access to equipment management and request handling

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- Bcrypt for password hashing
- Express Validator

### Frontend
- React 19
- React Router DOM
- Axios for API calls
- Vite for build tooling
- CSS3 with Netflix-inspired styling

## Domain

**Production Domain**: `equipment.co.in`

See `DNS_CONFIGURATION.md` for DNS setup instructions.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn
- Domain name (for production) - `equipment.co.in`

## Installation

### 1. Clone or navigate to the project directory
```bash
cd equipment-lending-portal
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Setup MongoDB
Ensure MongoDB is running on your system:
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

Or use MongoDB Atlas cloud database and update the connection string in `.env`

### 5. Configure Environment Variables

Backend `.env` file is already created. Update if needed:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/equipment-lending
JWT_SECRET=your_very_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
```

## Running the Application

### Start Backend Server
```bash
cd backend
npm start
# or for development with auto-reload
npm run dev
```

Backend will run on http://localhost:5000

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```

Frontend will run on http://localhost:3000

## Default Routes

### Frontend Routes
- `/` - Equipment Dashboard
- `/login` - User Login
- `/register` - User Registration
- `/my-requests` - View My Requests
- `/admin/equipment` - Manage Equipment (Admin/Staff)
- `/admin/requests` - Manage Requests (Admin/Staff)

### Backend API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

#### Equipment
- `GET /api/equipment` - Get all equipment (with filters)
- `GET /api/equipment/:id` - Get single equipment
- `POST /api/equipment` - Create equipment (Admin/Staff)
- `PUT /api/equipment/:id` - Update equipment (Admin/Staff)
- `DELETE /api/equipment/:id` - Delete equipment (Admin)

#### Requests
- `GET /api/requests` - Get all requests
- `GET /api/requests/:id` - Get single request
- `POST /api/requests` - Create new request
- `PUT /api/requests/:id/approve` - Approve request
- `PUT /api/requests/:id/reject` - Reject request
- `PUT /api/requests/:id/issue` - Issue equipment
- `PUT /api/requests/:id/return` - Mark as returned

## Testing the Application

1. **Register a User**: Navigate to `/register` and create an account
2. **Browse Equipment**: View available equipment on the dashboard
3. **Make a Request**: Click "Request" on any equipment
4. **Login as Admin**: Create an admin account to manage equipment
5. **Add Equipment**: Use the admin panel to add equipment
6. **Approve Requests**: View and approve pending requests

## Project Structure

```
equipment-lending-portal/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Equipment.js
│   │   └── Request.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── equipment.js
│   │   └── requests.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Features in Detail

### Equipment Categories
- Sports
- Lab Equipment
- Camera
- Musical Instrument
- Project Materials
- Other

### Equipment Conditions
- Excellent
- Good
- Fair
- Poor

### Request Status Flow
1. **Pending** → Initial request state
2. **Approved** → Approved by staff/admin
3. **Rejected** → Rejected by staff/admin
4. **Issued** → Equipment handed out
5. **Returned** → Equipment returned

### Conflict Prevention
The system prevents overlapping bookings by:
- Checking availability during request period
- Calculating already booked quantities
- Ensuring sufficient items for requested dates

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes with role-based access
- Input validation on both frontend and backend
- Secure token storage

## Future Enhancements

- Email notifications for request status changes
- QR code generation for equipment tracking
- Equipment usage analytics and reports
- Bulk import/export of equipment
- Calendar view for equipment availability
- Photo upload for equipment images
- Equipment maintenance tracking

## License

ISC

## Author

Created for educational institutions to manage equipment lending efficiently.

