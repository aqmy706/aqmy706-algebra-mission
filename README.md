# 🚀 Algebra Mission: Cari Nilai X

Website latihan matematik interaktif untuk pelajar **MATAR (Maahad Tahfiz ArRahmah)**.
Mengajar konsep algebra — mencari nilai *x* (nombor misteri) — dengan gaya game.

> ✨ Soalan Abah khas untuk **Haura · Hasna · Imam · Izzan** 💜

---

## ✨ Ciri-ciri

- **4 level** berperingkat: 🌱 Beginner → 🧭 Explorer → 🦸 Algebra Hero → 🏆 Master X
- **2 mode** setiap level: ➕ Tambah & Tolak, ✖️ Darab & Bahagi
- **Soalan dijana rawak & tidak berulang** setiap kali main (5 soalan unik / pusingan)
- Sistem **markah, XP, progress bar**, feedback animasi + hint
- **Sound effect** (Web Audio, boleh toggle 🔊/🔇)
- Tema **dark cyber-classroom**, responsif laptop & mobile
- **Tiada database** — semua dalam state React sahaja

## 🛠️ Teknologi

React 18 + Vite 5 (output statik tulen — boleh hos di mana-mana).

---

## ▶️ Jalankan di Local

```bash
npm install      # sekali sahaja
npm run dev      # http://localhost:5173
```

Bina versi production:

```bash
npm run build    # hasil dalam folder dist/
npm run preview  # pratonton hasil build
```

---

## 📦 Push ke Git

Repo tempatan sudah dimulakan & dicommit. Tambah remote anda kemudian push:

```bash
# Ganti URL dengan repo GitHub/GitLab anda
git remote add origin https://github.com/USERNAME/algebra-mission.git
git branch -M main
git push -u origin main
```

---

## 🌐 Deploy ke Custom Domain guna Laravel Forge

Walaupun ini app **statik (Vite/React)**, Laravel Forge boleh hos & auto-deploy
ia dengan mudah.

### 1. Cipta Site di Forge
- **Servers → pilih server → New Site**
- **Root Domain:** masukkan domain anda, cth `algebra.contohdomain.com`
- **Project Type:** pilih **Static HTML / Nuxt.js / Next.js**
- **Web Directory:** tukar kepada **`/dist`** ← penting (output build Vite)

### 2. Sambung Repository
- Buka site → tab **Apps** → **Git Repository**
- Pilih provider (GitHub/GitLab), repo & branch (cth `main`)
- **Jangan** tanda "Install Composer Dependencies" (ini bukan projek PHP)

### 3. Pastikan Node tersedia di server
SSH ke server sebagai pengguna `forge` dan pasang Node (jika belum):

```bash
nvm install --lts
nvm use --lts
```

### 4. Tetapkan Deploy Script
- Site → tab **Apps → Deploy Script**
- Salin kandungan fail [`forge-deploy.sh`](forge-deploy.sh) ke dalamnya
- (Ia akan `git pull`, `npm ci`, dan `npm run build` ke folder `dist/`)

### 5. SPA Fallback (Nginx)
- Site → **Edit Files → Edit Nginx Configuration**
- Gantikan blok `location /` dengan kandungan [`nginx-spa.conf`](nginx-spa.conf)
- Simpan (Forge akan reload Nginx automatik)

### 6. Custom Domain + SSL
- Halakan **DNS A record** domain anda ke **IP server Forge**
- Site → tab **SSL → Let's Encrypt → Obtain Certificate** (HTTPS percuma)

### 7. Deploy
- Tekan **Deploy Now**, atau aktifkan **Quick Deploy** supaya setiap
  `git push` ke branch akan auto-deploy.

Selesai — website akan hidup di `https://algebra.contohdomain.com` 🎉

---

## 📁 Struktur Projek

```
mathApps/
├── index.html              # halaman utama
├── package.json
├── vite.config.js
├── forge-deploy.sh         # skrip deploy untuk Laravel Forge
├── nginx-spa.conf          # config Nginx (SPA fallback)
├── public/rocket.svg       # favicon
└── src/
    ├── main.jsx
    ├── index.css           # tema cyber-classroom
    ├── App.jsx             # logik game + 4 skrin
    ├── data/questions.js   # penjana soalan rawak (4 level × 2 mode)
    └── utils/sound.js      # sound effect Web Audio
```
