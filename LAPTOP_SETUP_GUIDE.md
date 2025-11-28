# 🏠 Gram Panchayat Management System - Local Setup Guide

## 📋 Prerequisites

Before you start, make sure you have installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Check: `node --version`

2. **MySQL** (v8.0 or higher) or **MariaDB**
   - Download from: https://dev.mysql.com/downloads/workbench/
   - MySQL Workbench for database management

3. **Yarn** (Package Manager)
   - Install: `npm install -g yarn`
   - Check: `yarn --version`

---

## 🚀 Installation Steps

### Step 1: Extract Project Files

Extract the `gram-panchayat-project.tar.gz` file to your desired location:
```bash
# On Windows (using 7-Zip, WinRAR, or similar)
# Right-click → Extract Here

# On Mac/Linux
tar -xzf gram-panchayat-project.tar.gz
cd gram-panchayat
```

---

### Step 2: Setup MySQL Database

#### Option A: Using MySQL Workbench (Recommended)

1. Open **MySQL Workbench**
2. Connect to your local MySQL server
3. Create a new database:
   ```sql
   CREATE DATABASE gram_panchayat_db;
   ```

4. Create a user (or use root):
   ```sql
   CREATE USER 'gram_user'@'localhost' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON gram_panchayat_db.* TO 'gram_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

#### Option B: Using Command Line
```bash
mysql -u root -p
# Enter your MySQL root password

CREATE DATABASE gram_panchayat_db;
CREATE USER 'gram_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON gram_panchayat_db.* TO 'gram_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

### Step 3: Configure Backend

1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Copy `.env.example` to `.env`:
   ```bash
   # Windows
   copy .env.example .env

   # Mac/Linux
   cp .env.example .env
   ```

3. Edit `.env` file and update these values:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=gram_user
   DB_PASSWORD=your_password
   DB_NAME=gram_panchayat_db
   DB_PORT=3306

   # JWT Secret (keep as is or change)
   JWT_SECRET=your-secret-key-change-in-production
   JWT_EXPIRES_IN=24h

   # CORS (for local development)
   CORS_ORIGIN=http://localhost:3000
   ```

4. Install backend dependencies:
   ```bash
   yarn install
   ```

5. Create Kamble family data:
   ```bash
   node create_kamble_only.js
   ```

   You should see:
   ```
   ✅ Created Family: कांबळे कुटुंब
   ✅ Created Property: House 1248
   ✅ Created Water Connection: WC-1248
   ✅ Created 5 family members
   ✅ Created Admin User
   ```

---

### Step 4: Configure Frontend

1. Navigate to frontend folder:
   ```bash
   cd ../frontend
   ```

2. Copy `.env.example` to `.env`:
   ```bash
   # Windows
   copy .env.example .env

   # Mac/Linux
   cp .env.example .env
   ```

3. Edit `.env` file:
   ```env
   REACT_APP_BACKEND_URL=http://localhost:8001
   ```

4. Install frontend dependencies:
   ```bash
   yarn install
   ```

---

### Step 5: Run the Application

#### Terminal 1 - Run Backend:
```bash
cd backend
node server.js
```

You should see:
```
✅ MySQL connection established successfully.
🚀 Server running on http://0.0.0.0:8001
📊 API endpoint: http://localhost:8001/api
```

#### Terminal 2 - Run Frontend:
```bash
cd frontend
yarn start
```

Browser will automatically open at: `http://localhost:3000`

---

## 👥 Login Credentials

### Admin Account:
- **Email:** admin@grampanchayat.com
- **Password:** admin123

### Kamble Family Members (All use password: kamble123):
1. **Madhukar Shivaji Kamble** - madhukar.kamble@gmail.com
2. **Surekha Madhukar Kamble** - surekha.kamble@gmail.com
3. **Rutuja Madhukar Kamble** - rutuja.kamble@gmail.com
4. **Sayali Madhukar Kamble** - sayali.kamble@gmail.com
5. **Omkar Madhukar Kamble** - omkar.kamble@gmail.com

---

## 🏡 Test Data

- **Family:** कांबळे कुटुंब (Kamble Family)
- **Property:** House 1248 (Tax: ₹3,750)
- **Water Connection:** WC-1248 (Tax: ₹1,000)
- **Total Tax:** ₹4,750

---

## ✅ Features to Test

1. **Login** with any family member
2. **View Properties** - See House 1248 and Water Connection
3. **Make Payment** - Click "💳 ऑनलाइन भुगतान करा"
4. **Download Receipt** - After payment success
5. **Family-Wide Update** - Login with different family member, see payment status updated
6. **Admin Panel** - Login as admin to manage users and registrations

---

## 🔧 Troubleshooting

### Backend won't start:
- Check if MySQL is running (check Services or MySQL Workbench)
- Verify database credentials in `backend/.env`
- Check port 8001 is not in use

### Frontend won't start:
- Make sure backend is running first
- Check `frontend/.env` has correct `REACT_APP_BACKEND_URL`
- Try: `yarn cache clean && yarn install`

### Database connection error:
- Verify MySQL is running
- Check username and password in `.env`
- Ensure database `gram_panchayat_db` exists
- Check firewall settings

### Port already in use:
```bash
# Windows - Find and kill process
netstat -ano | findstr :8001
taskkill /PID [PID_NUMBER] /F

# Mac/Linux
lsof -ti:8001 | xargs kill -9
```

---

## 📊 MySQL Workbench Tips

1. **View Tables:**
   - Connect to `gram_panchayat_db`
   - Expand "Tables" in left sidebar
   - Right-click table → "Select Rows"

2. **Reset Payment Status:**
   ```sql
   UPDATE properties SET payment_status = 'pending';
   UPDATE water_connections SET payment_status = 'pending';
   ```

3. **View Users:**
   ```sql
   SELECT email, full_name, role FROM users;
   ```

4. **View Families:**
   ```sql
   SELECT * FROM families;
   ```

---

## 📁 Project Structure

```
gram-panchayat/
├── backend/
│   ├── config/          # Database configuration
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── utils/           # Utility functions
│   ├── server.js        # Main backend server
│   ├── .env             # Environment variables
│   └── package.json     # Dependencies
│
└── frontend/
    ├── src/
    │   ├── components/  # React components
    │   ├── App.js       # Main app
    │   └── index.js     # Entry point
    ├── public/          # Static files
    ├── .env             # Frontend config
    └── package.json     # Dependencies
```

---

## 🎯 Next Steps

1. Test all features
2. Take screenshots for documentation
3. Customize as needed
4. Add more families and properties

---

## 📞 Support

If you face any issues:
1. Check MySQL Workbench connection
2. Verify all environment variables
3. Check console for error messages
4. Ensure all dependencies are installed

---

**Happy Testing! 🎉**
