# Premio Resto - B2B Kitchen Purchasing Manager & OS

ระบบจัดการจัดซื้ออาหารสด แคตตาล็อกผู้ส่งมอบ (Suppliers) สูตรอาหาร และสำรองข้อมูลแบบคลาวด์ส่วนตัวผ่าน GitHub Sync Engine พัฒนาด้วย React 18, Vite, Express, TypeScript และ Tailwind CSS

---

## 🇹🇭 คู่มือการใช้งานร่วมกับ GitHub (Thai Guide)

โปรเจกต์นี้ได้รับการปรับปรุงระบบให้เป็น **Full-Stack (Vite + Express)** เพื่อรองรับการทำงานกับ API ที่ต้องการความปลอดภัยสูง โดยไม่มีการเปิดเผยข้อมูล Credentials สู่ฝั่ง Client และมีระบบสำรองข้อมูลอัตโนมัติบน GitHub Gists 

### 1. วิธีนำโปรเจกต์นี้ขึ้น GitHub ของคุณ (Push to GitHub)
หากคุณดาวน์โหลดไฟล์ ZIP จากเมนู Settings ของ AI Studio หรือต้องการนำขึ้น Repository ส่วนตัว:

1. เปิด Terminal ในโฟลเดอร์โปรเจกต์นี้
2. เริ่มต้นใช้งาน Git:
   ```bash
   git init
   ```
3. เพิ่มไฟล์ทั้งหมดเข้าสู่ Git (ระบบจะข้ามไฟล์ใน `.gitignore` เช่น `node_modules` และ `.env` ให้อัตโนมัติ):
   ```bash
   git add .
   ```
4. Commit การเปลี่ยนแปลงครั้งแรก:
   ```bash
   git commit -m "feat: init premio kitchen os with github backup engine"
   ```
5. สร้าง Repository ใหม่ในหน้าเว็บ GitHub แล้วคัดลอกลิงก์ Repository นั้นมา
6. เชื่อมต่อ Local Git กับ GitHub (แทนที่ URL ด้วยลิงก์ของคุณ):
   ```bash
   git remote add origin https://github.com/USERNAME/REPOSITORY-NAME.git
   ```
7. ตั้งชื่อ Branch หลักและ Push ข้อมูลขึ้นระบบ:
   ```bash
   git branch -M main
   git push -u origin main
   ```

### 2. วิธีตั้งค่าปุ่ม "เชื่อมต่อ GitHub" ในหน้า Settings (OAuth Setup)
เพื่อให้ฟีเจอร์การสำรองข้อมูล (Backup) และกู้คืนข้อมูล (Restore) ผ่าน GitHub Gists ทำงานได้สมบูรณ์:

1. ไปที่บัญชี GitHub ของคุณ -> **Settings** -> **Developer Settings** -> **OAuth Apps** -> **Register a new application**
2. ตั้งค่าข้อมูลดังนี้:
   - **Application Name**: `Premio Resto Kitchen OS`
   - **Homepage URL**: ลิงก์แอปพลิเคชันของคุณ (หรือ `http://localhost:3000` สำหรับการรันในเครื่อง)
   - **Authorization callback URL**: `http://localhost:3000/api/auth/github/callback` (หรือลิงก์ Domain แอปจริงตามด้วย `/api/auth/github/callback`)
3. กดลงทะเบียนเพื่อรับ **Client ID** และกดสร้าง **Client Secret**
4. นำค่าที่ได้มาเขียนลงในไฟล์ `.env` ในเครื่องของคุณ:
   ```env
   GITHUB_CLIENT_ID=รหัส_Client_ID_ของคุณ
   GITHUB_CLIENT_SECRET=รหัส_Client_Secret_ของคุณ
   ```

---

## 🇺🇸 English Guide (Local Installation & Setup)

This project has been upgraded to a robust **Full-Stack (React SPA + Express Backend)** architecture. This keeps all secrets safe server-side and enables rich GitHub Cloud backup capabilities.

### ⚙️ Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)

### 🚀 Getting Started

#### 1. Install Dependencies
```bash
npm install
```

#### 2. Environment Setup
Copy the example environment file and fill in your GitHub OAuth app credentials:
```bash
cp .env.example .env
```
Edit `.env` and fill in:
```env
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

#### 3. Run Development Server
Boot both the Express API server and Vite compiler in dev-mode using single command:
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

#### 4. Build and Run for Production
To bundle and compile the application for a cloud server or deployment:
```bash
npm run build
npm run start
```

---

## 📁 Project Architecture & Layout

- `server.ts` - Custom Express server handling asset routing and GitHub OAuth integration securely.
- `/src/components/AppStateContext.tsx` - Core global state manager, handling data models and sync notifications.
- `/src/components/SettingsView.tsx` - Admin control dashboard, including the GitHub Cloud Sync & Backup Engine panel.
- `/src/components/InvoiceShareView.tsx` - Purchase Order (PO) invoice visualizer, sharing exporter, and review panel.
- `.gitignore` - Correctly pre-configured to keep sensitive keys and vendor build packages away from GitHub commits.
