\# 🎟️ EventEase – Event Booking Management System



\## 📌 Project Description



EventEase is a full-stack web application developed to simplify event discovery, event management and online ticket booking.



Users can browse events, book tickets and manage their bookings. Administrators can manage events, users and bookings through a dedicated dashboard.



\## 🚀 Key Features



\### 👤 User Module

\- User registration and login

\- JWT-based authentication

\- Browse available events

\- View event details

\- Book event tickets

\- View booking history

\- Cancel bookings



\### 🔐 Admin Module

\- Secure admin login

\- Admin dashboard with statistics

\- Add new events

\- View all events

\- Edit events

\- Delete events

\- Manage users

\- View and manage bookings



\## 🛠️ Technologies Used



| Layer | Technology |

|---|---|

| Frontend | React.js, Vite, JavaScript, CSS |

| Backend | Java, Spring Boot, Maven |

| Security | Spring Security, JWT |

| Database | MySQL |

| Database Tool | XAMPP, phpMyAdmin |

| Version Control | Git, GitHub |



\## 📂 Project Structure



```text

EventBookingSystem/

├── backend/

│   ├── src/

│   └── pom.xml

├── frontend/

│   ├── src/

│   ├── public/

│   └── package.json

├── database/

├── .gitignore

└── README.md

```



\## ⚙️ Installation and Setup



\### Prerequisites

\- Java JDK

\- Node.js and npm

\- XAMPP

\- Git



\### 1. Clone Repository



```bash

git clone https://github.com/chavanankita9595-star/EventEase.git

cd EventBookingSystem

```



\### 2. Configure Database



1\. Open XAMPP Control Panel.

2\. Start MySQL.

3\. Open phpMyAdmin.

4\. Create a database named `event\_booking\_db`.

5\. Configure your backend database connection using your local MySQL port and credentials.



\### 3. Start Backend



```powershell

cd backend

.\\mvnw.cmd spring-boot:run

```



Backend URL: `http://localhost:8080`



\### 4. Start Frontend



Open another terminal:



```powershell

cd frontend

npm install

npm run dev

```



Frontend URL: `http://localhost:5173`



\## 🔗 API Base URL



`http://localhost:8080/api`



\## 🧪 Testing



The following features have been manually tested:



\- User registration and login

\- Admin authentication

\- Event creation

\- Event listing

\- Event editing

\- Event deletion

\- Event booking

\- Booking cancellation

\- Booking history

\- Admin dashboard



\## 🔒 Security



\- JWT-based authentication

\- Role-based authorization

\- Protected admin APIs

\- Password encryption



Never upload database passwords, JWT secrets or private credentials to GitHub.



\## 👩‍💻 Developer



\*\*Ankita Chavan\*\*



GitHub: \[Ankita-Chavan14](https://github.com/chavanankita9595-star)



\## 📌 Project Status



Core user and administrator features have been implemented and manually tested.



Future enhancements:

\- Online payment integration

\- Email notifications

\- Automated testing

\- Cloud deployment



\---



\*\*EventEase – Making Event Booking Easier!\*\*

