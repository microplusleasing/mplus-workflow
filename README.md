# MPLUS Workflow

ระบบ Workflow พัฒนาด้วย **Next.js 14**, **React 18**, **Prisma**, และ **MSSQL**
รองรับการใช้งานผ่าน **Windows Server + IIS**

---

# Tech Stack

## Frontend

* Next.js 14
* React 18
* TypeScript
* Tailwind CSS
* Radix UI
* React Hook Form
* Zod

## Backend / Infrastructure

* Node.js
* Prisma ORM
* MSSQL
* Oracle DB (บางส่วนของระบบ)
* Nodemailer

---

# Prerequisites

ก่อนเริ่มต้นใช้งานให้ติดตั้ง

* Node.js (แนะนำ Version LTS)
* npm
* MSSQL
* Prisma CLI

ตรวจสอบเวอร์ชัน

```bash
node -v
npm -v
```

---

# Getting Started (Local Development)

Clone project

```bash
git clone <repository-url>
```

เข้า project

```bash
cd mplus-workflow
```

ติดตั้ง package

```bash
npm install
```

---

## ตั้งค่า Environment

สร้างไฟล์ `.env`

ตัวอย่าง

```env
DATABASE_URL=""
```

> ตรวจสอบให้สามารถเชื่อมต่อ Database ได้

---

## Generate Prisma

ดึง schema จาก database

```bash
npx prisma db pull
```

สร้าง Prisma Client

```bash
npx prisma generate
```

---

## Run Development Server

เปิดระบบสำหรับ Development

```bash
npm run dev
```

จากนั้นเปิด

```txt
http://localhost:3000
```

---

# Available Scripts

### Start Development

```bash
npm run dev
```

เริ่มระบบแบบ Development Mode

---

### Build Project

```bash
npm run build
```

Build สำหรับ Production

---

### Start Production

```bash
npm run start
```

จะเรียก

```bash
node server.js
```

---

### Lint

```bash
npm run lint
```

ตรวจสอบ Coding Style

---

# Production Deployment (Windows Server + IIS)

## 1. Prepare Source Code

สร้าง ZIP โดย **ไม่รวม**

```txt
.git
.next
node_modules
```

และให้มีไฟล์

```txt
server.js
web.config
```

อยู่ใน ZIP

---

## 2. Upload Project

แตกไฟล์ไปไว้บน Server

ตัวอย่าง

```txt
C:\inetpub\wwwroot\mpls-workflow
```

---

## 3. Install Dependencies

เปิด CMD

```bash
cd C:\inetpub\wwwroot\mpls-workflow
```

ติดตั้ง package

```bash
npm install
```

---

## 4. ตรวจสอบ Package (ถ้าจำเป็น)

```bash
npm audit
```

ตัวอย่าง package ที่อาจมีปัญหา

* next
* nanoid

---

## 5. Setup Prisma

ตรวจสอบ `.env`

```env
DATABASE_URL=""
```

จากนั้น

```bash
npx prisma db pull
```

และ

```bash
npx prisma generate
```

---

## 6. Build Production

```bash
npm run build
```

---

## 7. IIS Configuration

ตรวจสอบสิทธิ์ Folder

* Read
* Execute
* Modify (ถ้าจำเป็น)

จากนั้นเปิด IIS

* Add Website
* เลือก Physical Path
* ตั้งค่า Binding
* Start Site

---

# Project Structure

```txt
.
├── app/
├── components/
├── lib/
├── prisma/
├── public/
├── server.js
├── web.config
├── package.json
└── README.md
```

---

# Useful Commands

ลบ package และติดตั้งใหม่

```bash
rm -rf node_modules
npm install
```

Build ตรวจสอบก่อน deploy

```bash
npm run build
```

ตรวจสอบ package

```bash
npm audit
```

---

# Additional Update

## npm Update (14/05/2025)

```bash
npm install -g npm@11.3.0
```
