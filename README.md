<<<<<<< HEAD
# E-Gram_SEVA_Complete
=======
# 🏠 Gram Panchayat Management System

## 🚀 Quick Start (3 Simple Steps)

### 1️⃣ Setup MySQL Database
Open **MySQL Workbench** and run:
```sql
CREATE DATABASE gram_panchayat_db;
CREATE USER 'gram_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON gram_panchayat_db.* TO 'gram_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2️⃣ Configure Environment
Edit `backend/.env`:
```env
DB_HOST=localhost
DB_USER=gram_user
DB_PASSWORD=your_password
DB_NAME=gram_panchayat_db
DB_PORT=3306
```

Edit `frontend/.env`:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

### 3️⃣ Install & Run

#### Windows:
```cmd
cd backend
yarn install
node create_kamble_only.js
cd ../frontend
yarn install
```
Then double-click: `START_WINDOWS.bat`

#### Mac/Linux:
```bash
cd backend
yarn install
node create_kamble_only.js
cd ../frontend
yarn install
chmod +x ../START_MAC_LINUX.sh
../START_MAC_LINUX.sh
```

---

## 🔐 Login Credentials

**Admin:** admin@grampanchayat.com / admin123  
**User:** madhukar.kamble@gmail.com / kamble123

---

## 📖 Full Documentation
See `LAPTOP_SETUP_GUIDE.md` for detailed instructions.

---

## 🌐 Access URLs
- Frontend: http://localhost:3000
- Backend: http://localhost:8001

---

**Made with ❤️ for Gram Panchayat तळंदगे**
>>>>>>> f897abb (Initial commit)
