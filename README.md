# ⚡ ResistorCalc

**Kalkulator kode warna resistor untuk resistor 4, 5, dan 6 gelang.**

ResistorCalc adalah media pembelajaran elektronika berbasis web yang membantu mahasiswa Teknik Elektronika dan pemula membaca nilai resistor. Pilih warna setiap gelang, lalu kalkulator langsung menampilkan nilai resistansi, toleransi, rentang minimum–maksimum, serta langkah perhitungannya.

<p>
  <a href="https://github.com/akmalfathpro/resistorcalc">
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
  </a>
  <a href="https://github.com/akmalfathpro/resistorcalc">
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
  </a>
  <a href="https://github.com/akmalfathpro/resistorcalc">
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  </a>
  <a href="https://akmalfathpro.github.io/resistorcalc/">
    <img src="https://img.shields.io/badge/Hosting-GitHub%20Pages-2ea44f?style=flat-square&logo=github&logoColor=white" alt="GitHub Pages" />
  </a>
</p>

**🔗 [Demo Website](https://akmalfathpro.github.io/resistorcalc/)** · **📂 [Repository GitHub](https://github.com/akmalfathpro/resistorcalc)**

---

## 📸 Preview Website

<p align="center">
  <strong>📷 Preview belum tersedia</strong><br />
  <sub>Screenshot asli akan ditampilkan setelah file gambar yang valid ditambahkan.</sub>
</p>

> **Status screenshot:** file `screenshots/resistorcalc-preview.png` sudah ada di repository, tetapi saat audit masih berukuran **0 byte** sehingga bukan gambar valid dan belum dapat dirender oleh GitHub. Karena itu, gambar tidak ditampilkan di sini agar tidak muncul sebagai gambar rusak.
>
> **Cara menambahkan screenshot asli:**
>
> 1. Buka [demo website](https://akmalfathpro.github.io/resistorcalc/) dan ambil tangkapan layar halaman utama, termasuk kalkulator dan hasil perhitungan.
> 2. Simpan gambar sebagai `screenshots/resistorcalc-preview.png` (format PNG).
> 3. Ganti blok preview di atas dengan sintaks berikut:
>
>    ```markdown
>    ![Tampilan antarmuka ResistorCalc](screenshots/resistorcalc-preview.png)
>    ```
>
> 4. Commit dan push perubahan agar gambar tampil di GitHub.
>
> Selama screenshot belum tersedia, gunakan [demo website](https://akmalfathpro.github.io/resistorcalc/) untuk melihat tampilan langsung.

## 🚀 Demo Website

Website dapat diakses secara publik melalui GitHub Pages:

**https://akmalfathpro.github.io/resistorcalc/**

Demo ini dapat langsung digunakan tanpa instalasi maupun proses build.

## ✨ Fitur Utama

- **Kalkulator resistor 4, 5, dan 6 gelang** dengan aturan digit dan pengali yang sesuai.
- **Perhitungan otomatis** nilai resistansi dalam Ω, kΩ, atau MΩ.
- **Toleransi resistor** ditampilkan dalam persen.
- **Rentang resistansi minimum dan maksimum** berdasarkan nilai toleransi.
- **Langkah perhitungan** yang menjelaskan cara nilai akhir diperoleh.
- **Ilustrasi resistor interaktif** yang berubah mengikuti warna pilihan.
- **Validasi warna** sesuai fungsi setiap gelang, sehingga pilihan tidak valid tidak ditampilkan.
- **Panduan 12 warna resistor** berisi nilai angka, pengali, toleransi, dan koefisien suhu (TCR).
- **Tombol salin hasil** dan **reset** untuk mempermudah penggunaan.
- **Penyimpanan pilihan** melalui LocalStorage, sehingga pilihan terakhir tetap tersimpan di browser.
- **Tampilan responsif** untuk desktop, tablet, dan smartphone.

## 🛠️ Teknologi yang Digunakan

| Teknologi | Penggunaan |
| --- | --- |
| **HTML5** | Struktur halaman, formulir pilihan warna, tabel panduan, dan elemen semantik. |
| **CSS3** | Desain antarmuka, card, animasi, serta layout responsif. |
| **JavaScript** | Logika perhitungan, validasi warna, pembaruan ilustrasi, penyalinan hasil, dan LocalStorage. |

Proyek ini menggunakan **Vanilla JavaScript** tanpa framework, tanpa backend, dan tanpa database. Seluruh perhitungan berjalan di browser pengguna.

## 📂 Struktur Folder

```text
resistorcalc/
├── screenshots/
│   └── resistorcalc-preview.png   # Screenshot antarmuka untuk README
├── index.html                     # Struktur utama halaman website
├── style.css                      # Styling dan layout responsif
├── script.js                      # Logika kalkulator dan interaksi
├── README.md                      # Dokumentasi proyek
└── .gitattributes                 # Pengaturan normalisasi teks Git
```

> Folder `screenshots/` disediakan untuk menyimpan screenshot. Folder `.git/` tidak ditampilkan karena hanya berisi metadata repository.

## 💻 Cara Menjalankan

### Melalui demo online

Buka [https://akmalfathpro.github.io/resistorcalc/](https://akmalfathpro.github.io/resistorcalc/) di browser.

### Menjalankan secara lokal

1. Clone repository:

   ```bash
   git clone https://github.com/akmalfathpro/resistorcalc.git
   cd resistorcalc
   ```

2. Buka file `index.html` langsung di browser dengan cara klik dua kali.

3. Alternatif di VS Code:
   - Buka folder proyek di VS Code.
   - Klik kanan `index.html`, lalu pilih **Open with Live Server** jika ekstensi Live Server sudah terpasang.

Tidak diperlukan instalasi dependensi, Node.js, atau proses build. Pastikan `index.html`, `style.css`, dan `script.js` berada dalam folder yang sama agar seluruh tampilan dan fitur termuat dengan benar.

## 📖 Cara Penggunaan

1. Buka website melalui demo atau file `index.html`.
2. Pilih jumlah gelang resistor: **4 gelang**, **5 gelang**, atau **6 gelang**.
3. Tentukan warna pada setiap dropdown gelang. Pilihan warna otomatis disesuaikan dengan fungsi gelang tersebut.
4. Perhatikan ilustrasi resistor dan hasil perhitungan yang diperbarui secara langsung.
5. Baca nilai resistansi, toleransi, serta rentang minimum dan maksimum. Pada resistor 6 gelang, nilai koefisien suhu juga ditampilkan.
6. Gunakan tombol **Salin hasil** untuk menyalin ringkasan, tombol **Reset** untuk kembali ke contoh awal, atau tabel **Panduan kode warna** sebagai referensi.

## 🎯 Tujuan Proyek

ResistorCalc dibuat sebagai **media pembelajaran elektronika** untuk membantu pengguna memahami cara membaca kode warna resistor dan hubungan antara warna, nilai resistansi, toleransi, serta rentang nilai resistor.

Selain itu, proyek ini menjadi sarana latihan pengembangan website menggunakan HTML, CSS, dan JavaScript murni, meliputi pembuatan layout responsif, manipulasi DOM, validasi input, perhitungan berbasis aturan, penyimpanan data di sisi klien, dan penyusunan antarmuka yang mudah digunakan.

## 📄 Lisensi

Lisensi proyek ini **belum ditentukan**. Repository belum menyertakan file `LICENSE`, sehingga tidak ada izin penggunaan yang dinyatakan secara eksplisit. Untuk menggunakan atau mendistribusikan kembali kode ini, silakan hubungi pemilik repository terlebih dahulu.

---

<p align="center">
  <sub>Dibuat untuk pembelajaran elektronika dan pengembangan web · <a href="#-resistorcalc">Kembali ke atas</a></sub>
</p>
