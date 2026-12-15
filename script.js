
// ==========================================
// SIMULASI INTERAKTIF BANDUL MATEMATIS
// LABORATORIUM FISIKA VIRTUAL
// ==========================================

// KONSTANTA DAN VARIABEL UTAMA

const gravitasi = 9.8;

let panjang = 0;
let sudutAwal = 0;
let kecepatan = 1;

let waktu = 0;
let berjalan = false;
let dataPercobaan = [];

let waktuSebelumnya = 0;
let animasiID = null;

// VARIABEL PENGUKURAN PERIODE

let pengukuranAktif = false;
let waktuAwalPengukuran = null;
let jumlahGetaranTerukur = 0;
let sudutSebelumnya = 0;

const targetGetaran = 10;


// ==========================================
// MENGAMBIL ELEMEN HTML
// ==========================================

const halamanIdentitas = document.getElementById("halamanIdentitas");
const aplikasi = document.getElementById("aplikasi");
const formIdentitas = document.getElementById("formIdentitas");

const namaInput = document.getElementById("namaSiswa");
const kelasInput = document.getElementById("kelasSiswa");

const namaTampil = document.getElementById("namaTampil");
const kelasTampil = document.getElementById("kelasTampil");

const panjangInput = document.getElementById("panjangTali");
const sudutInput = document.getElementById("sudutAwal");
const kecepatanInput = document.getElementById("kecepatanAnimasi");

const nilaiPanjang = document.getElementById("nilaiPanjang");
const nilaiSudut = document.getElementById("nilaiSudut");
const nilaiKecepatan = document.getElementById("nilaiKecepatan");

const nilaiPeriode = document.getElementById("nilaiPeriode");
const nilaiFrekuensi = document.getElementById("nilaiFrekuensi");
const waktuSimulasi = document.getElementById("waktuSimulasi");

const pesanParameter = document.getElementById("pesanParameter");

const tombolMulai = document.getElementById("tombolMulai");
const tombolJeda = document.getElementById("tombolJeda");
const tombolUlang = document.getElementById("tombolUlang");
const tombolCatat = document.getElementById("tombolCatat");

const tombolHapusData = document.getElementById("tombolHapusData");
const tombolKeluar = document.getElementById("tombolKeluar");

const isiTabelData = document.getElementById("isiTabelData");

const kanvas = document.getElementById("pendulumCanvas");
const ctx = kanvas.getContext("2d");

const grafikGerak = document.getElementById("motionGraph");
const ctxGerak = grafikGerak.getContext("2d");

const grafikPercobaan = document.getElementById("experimentGraph");
const ctxPercobaan = grafikPercobaan.getContext("2d");


// ==========================================
// IDENTITAS SISWA
// ==========================================

formIdentitas.addEventListener("submit", function(event) {

    event.preventDefault();

    const nama = namaInput.value.trim();
    const kelas = kelasInput.value.trim();

    if (!nama || !kelas) {
        alert("Silakan lengkapi nama dan kelas terlebih dahulu.");
        return;
    }

    namaTampil.textContent = nama;
    kelasTampil.textContent = kelas;

    halamanIdentitas.classList.add("tersembunyi");
    aplikasi.classList.remove("tersembunyi");

    document.querySelector(".avatar").textContent =
        nama.charAt(0).toUpperCase();

    gambarBandul();
    gambarGrafikGerak();
    gambarGrafikPercobaan();
});


// ==========================================
// NAVIGASI HALAMAN
// ==========================================

const tombolMenu = document.querySelectorAll(".menu-item");
const semuaHalaman = document.querySelectorAll(".halaman-konten");

const judulHalaman = document.getElementById("judulHalaman");

const daftarJudul = {
    simulasi: "Simulasi Bandul Matematis",
    grafik: "Grafik Hasil Pengamatan",
    data: "Data Percobaan",
    inkuiri: "Panduan Inkuiri Terbimbing"
};

tombolMenu.forEach(function(tombol) {

    tombol.addEventListener("click", function() {

        const tujuan = tombol.dataset.halaman;

        tombolMenu.forEach(function(item) {
            item.classList.remove("aktif");
        });

        tombol.classList.add("aktif");

        semuaHalaman.forEach(function(halaman) {
            halaman.classList.remove("aktif");
        });

        document.getElementById("halaman-" + tujuan)
            .classList.add("aktif");

        judulHalaman.textContent = daftarJudul[tujuan];

        if (tujuan === "grafik") {
            gambarGrafikGerak();
            gambarGrafikPercobaan();
        }

        if (tujuan === "simulasi") {
            gambarBandul();
        }

    });

});


// ==========================================
// KELUAR DARI APLIKASI
// ==========================================

tombolKeluar.addEventListener("click", function() {

    berhenti();

    waktu = 0;
    resetPengukuran();

    aplikasi.classList.add("tersembunyi");
    halamanIdentitas.classList.remove("tersembunyi");

    formIdentitas.reset();

});


// ==========================================
// PERHITUNGAN FISIKA
// ==========================================

function hitungPeriode() {

    if (panjang <= 0) {
        return 0;
    }

    return 2 * Math.PI * Math.sqrt(panjang / gravitasi);

}


function hitungFrekuensi() {

    const periode = hitungPeriode();

    if (periode <= 0) {
        return 0;
    }

    return 1 / periode;

}


function hitungSimpangan(t) {

    const amplitudo = sudutAwal * Math.PI / 180;
    const periode = hitungPeriode();

    if (periode <= 0) {
        return 0;
    }

    const omega = 2 * Math.PI / periode;

    return amplitudo * Math.cos(omega * t);

}


function formatAngka(nilai, digit = 3) {
    return Number(nilai).toFixed(digit);
}


function parameterValid() {
    return panjang > 0 && sudutAwal > 0;
}


// ==========================================
// MEMPERBARUI PARAMETER
// ==========================================

function perbaruiParameter() {

    panjang = Number(panjangInput.value);
    sudutAwal = Number(sudutInput.value);
    kecepatan = Number(kecepatanInput.value);

    nilaiPanjang.textContent = formatAngka(panjang, 2);
    nilaiSudut.textContent = sudutAwal;
    nilaiKecepatan.textContent = kecepatan;

    if (parameterValid()) {

        const periode = hitungPeriode();
        const frekuensi = hitungFrekuensi();

        nilaiPeriode.textContent = formatAngka(periode, 3);
        nilaiFrekuensi.textContent = formatAngka(frekuensi, 3);

        pesanParameter.textContent =
            "Parameter siap. Jalankan simulasi untuk mengamati gerak bandul.";

        tombolMulai.disabled = false;
        tombolCatat.disabled = false;

    } else {

        nilaiPeriode.textContent = "—";
        nilaiFrekuensi.textContent = "—";

        pesanParameter.textContent =
            "Atur panjang tali dan sudut awal lebih dari nol.";

        tombolMulai.disabled = true;
        tombolCatat.disabled = true;

        berhenti();
        resetPengukuran();

        waktu = 0;
        waktuSimulasi.textContent = "0.00";

    }

    gambarBandul();
    gambarGrafikGerak();
    gambarGrafikPercobaan();

}


panjangInput.addEventListener("input", perbaruiParameter);
sudutInput.addEventListener("input", perbaruiParameter);
kecepatanInput.addEventListener("input", perbaruiParameter);


// ==========================================
// GAMBAR VISUAL BANDUL
// ==========================================

function gambarBandul() {

    const lebar = kanvas.width;
    const tinggi = kanvas.height;

    ctx.clearRect(0, 0, lebar, tinggi);

    const latar = ctx.createLinearGradient(0, 0, 0, tinggi);

    latar.addColorStop(0, "#f3f9ff");
    latar.addColorStop(1, "#ffffff");

    ctx.fillStyle = latar;
    ctx.fillRect(0, 0, lebar, tinggi);

    // Garis bantu

    ctx.strokeStyle = "#e5edf6";
    ctx.lineWidth = 1;

    for (let x = 0; x < lebar; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, tinggi);
        ctx.stroke();
    }

    for (let y = 0; y < tinggi; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(lebar, y);
        ctx.stroke();
    }

    const titikGantungX = lebar / 2;
    const titikGantungY = 55;

    const panjangVisual = 260;

    const sudut = parameterValid()
        ? hitungSimpangan(waktu)
        : 0;

    const xBandul = titikGantungX +
        panjangVisual * Math.sin(sudut);

    const yBandul = titikGantungY +
        panjangVisual * Math.cos(sudut);

    // Garis keseimbangan

    ctx.save();

    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "#a9bed4";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(titikGantungX, titikGantungY);
    ctx.lineTo(
        titikGantungX,
        titikGantungY + panjangVisual + 40
    );

    ctx.stroke();
    ctx.restore();

    // Busur lintasan

    ctx.beginPath();

    ctx.arc(
        titikGantungX,
        titikGantungY,
        panjangVisual,
        Math.PI / 2 - 0.6,
        Math.PI / 2 + 0.6
    );

    ctx.strokeStyle = "#b9d9f4";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Penyangga

    ctx.fillStyle = "#526d8b";
    ctx.fillRect(
        titikGantungX - 65,
        titikGantungY - 13,
        130,
        9
    );

    ctx.fillStyle = "#9bb6d2";
    ctx.fillRect(
        titikGantungX - 4,
        titikGantungY - 4,
        8,
        15
    );

    // Tali

    ctx.beginPath();
    ctx.moveTo(titikGantungX, titikGantungY);
    ctx.lineTo(xBandul, yBandul);

    ctx.strokeStyle = "#526d8b";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.stroke();

    // Titik gantung

    ctx.beginPath();
    ctx.arc(
        titikGantungX,
        titikGantungY,
        7,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#3987e8";
    ctx.fill();

    // Bayangan

    ctx.beginPath();

    ctx.ellipse(
        xBandul,
        tinggi - 39,
        27,
        8,
        0,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "rgba(57, 135, 232, 0.10)";
    ctx.fill();

    // Bola bandul

    const gradasi = ctx.createRadialGradient(
        xBandul - 9,
        yBandul - 10,
        2,
        xBandul,
        yBandul,
        24
    );

    gradasi.addColorStop(0, "#91c7ff");
    gradasi.addColorStop(0.55, "#3987e8");
    gradasi.addColorStop(1, "#1f63b6");

    ctx.beginPath();
    ctx.arc(xBandul, yBandul, 22, 0, Math.PI * 2);

    ctx.fillStyle = gradasi;
    ctx.fill();

    ctx.strokeStyle = "#2468b6";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Label

    ctx.fillStyle = "#71869e";
    ctx.font = "15px Arial";
    ctx.fillText("θ", titikGantungX + 24, titikGantungY + 45);

    ctx.fillStyle = "#344d6a";
    ctx.font = "bold 15px Arial";

    ctx.fillText("BANDUL MATEMATIS", 25, 30);

    ctx.font = "12px Arial";
    ctx.fillStyle = "#8498ad";

    ctx.fillText(
        "Panjang tali: " + formatAngka(panjang, 2) + " m",
        25,
        52
    );

    ctx.fillText(
        "Sudut awal: " + sudutAwal + "°",
        25,
        70
    );

    ctx.fillText(
        "Waktu: " + formatAngka(waktu, 2) + " s",
        25,
        88
    );

}


// ==========================================
// ANIMASI BANDUL
// ==========================================

function animasikan(timestamp) {

    if (!berjalan) return;

    if (!waktuSebelumnya) {
        waktuSebelumnya = timestamp;
    }

    const selang = Math.min(
        (timestamp - waktuSebelumnya) / 1000,
        0.05
    );

    waktuSebelumnya = timestamp;

    waktu += selang * kecepatan;

    waktuSimulasi.textContent = formatAngka(waktu, 2);

    // Pengukuran otomatis
    periksaPengukuran();

    gambarBandul();
    gambarGrafikGerak();

    animasiID = requestAnimationFrame(animasikan);

}


function mulai() {

    if (!parameterValid()) {
        alert("Atur panjang tali dan sudut awal terlebih dahulu.");
        return;
    }

    if (berjalan) return;

    berjalan = true;
    waktuSebelumnya = 0;

    animasiID = requestAnimationFrame(animasikan);

}


function berhenti() {

    berjalan = false;

    if (animasiID !== null) {
        cancelAnimationFrame(animasiID);
        animasiID = null;
    }

    waktuSebelumnya = 0;

}


function jeda() {
    berhenti();
}


function ulangi() {

    berhenti();

    waktu = 0;
    waktuSimulasi.textContent = "0.00";

    resetPengukuran();

    gambarBandul();
    gambarGrafikGerak();

}


tombolMulai.addEventListener("click", mulai);
tombolJeda.addEventListener("click", jeda);
tombolUlang.addEventListener("click", ulangi);


// ==========================================
// GRAFIK SUDUT TERHADAP WAKTU
// ==========================================

function gambarGrafikGerak() {

    const w = grafikGerak.width;
    const h = grafikGerak.height;

    ctxGerak.clearRect(0, 0, w, h);

    ctxGerak.fillStyle = "#fbfdff";
    ctxGerak.fillRect(0, 0, w, h);

    const kiri = 75;
    const kanan = w - 35;
    const atas = 30;
    const bawah = h - 55;

    const lebar = kanan - kiri;
    const tinggi = bawah - atas;

    const amplitudo = sudutAwal;
    const periode = hitungPeriode();

    // Garis kisi

    ctxGerak.strokeStyle = "#e7edf5";
    ctxGerak.lineWidth = 1;

    for (let i = 0; i <= 4; i++) {

        const y = atas + tinggi * i / 4;

        ctxGerak.beginPath();
        ctxGerak.moveTo(kiri, y);
        ctxGerak.lineTo(kanan, y);
        ctxGerak.stroke();

    }

    for (let i = 0; i <= 6; i++) {

        const x = kiri + lebar * i / 6;

        ctxGerak.beginPath();
        ctxGerak.moveTo(x, atas);
        ctxGerak.lineTo(x, bawah);
        ctxGerak.stroke();

    }

    // Sumbu

    ctxGerak.strokeStyle = "#8296ad";
    ctxGerak.lineWidth = 1.5;

    ctxGerak.beginPath();
    ctxGerak.moveTo(kiri, atas);
    ctxGerak.lineTo(kiri, bawah);
    ctxGerak.lineTo(kanan, bawah);
    ctxGerak.stroke();

    // Label

    ctxGerak.fillStyle = "#647b94";
    ctxGerak.font = "13px Arial";

    ctxGerak.fillText("θ (derajat)", 12, 22);
    ctxGerak.fillText("Waktu (s)", kanan - 75, h - 12);

    // Skala Y

    ctxGerak.textAlign = "right";
    ctxGerak.font = "11px Arial";

    const skalaY = amplitudo > 0 ? amplitudo : 30;

    for (let i = 0; i <= 4; i++) {

        const nilai = skalaY - 2 * skalaY * i / 4;
        const y = atas + tinggi * i / 4;

        ctxGerak.fillText(
            formatAngka(nilai, 0),
            kiri - 12,
            y + 4
        );

    }

    // Skala X

    ctxGerak.textAlign = "center";

    const rentangWaktu = Math.max(periode * 2, 4);

    for (let i = 0; i <= 6; i++) {

        const nilai = rentangWaktu * i / 6;
        const x = kiri + lebar * i / 6;

        ctxGerak.fillText(
            formatAngka(nilai, 1),
            x,
            bawah + 20
        );

    }

    ctxGerak.textAlign = "left";

    // Kurva gerak

    if (parameterValid()) {

        ctxGerak.beginPath();

        const jumlahTitik = 400;

        for (let i = 0; i <= jumlahTitik; i++) {

            const t = rentangWaktu * i / jumlahTitik;

            const sudut = sudutAwal *
                Math.cos(2 * Math.PI * t / periode);

            const x = kiri + t / rentangWaktu * lebar;

            const y = atas +
                ((skalaY - sudut) / (2 * skalaY)) * tinggi;

            if (i === 0) {
                ctxGerak.moveTo(x, y);
            } else {
                ctxGerak.lineTo(x, y);
            }

        }

        ctxGerak.strokeStyle = "#3987e8";
        ctxGerak.lineWidth = 3;
        ctxGerak.stroke();

        // Titik waktu sekarang

        const waktuGrafik = waktu % rentangWaktu;

        const sudutSekarang = sudutAwal *
            Math.cos(2 * Math.PI * waktuGrafik / periode);

        const xSekarang =
            kiri + waktuGrafik / rentangWaktu * lebar;

        const ySekarang =
            atas + ((skalaY - sudutSekarang) / (2 * skalaY)) * tinggi;

        ctxGerak.beginPath();
        ctxGerak.arc(xSekarang, ySekarang, 5, 0, Math.PI * 2);

        ctxGerak.fillStyle = "#24b8a5";
        ctxGerak.fill();

    } else {

        ctxGerak.fillStyle = "#9aa9ba";
        ctxGerak.font = "13px Arial";
        ctxGerak.textAlign = "center";

        ctxGerak.fillText(
            "Atur parameter untuk menampilkan grafik.",
            w / 2,
            h / 2
        );

        ctxGerak.textAlign = "left";

    }

}


// ==========================================
// PENGUKURAN PERIODE OTOMATIS
// ==========================================

function mulaiPengukuran() {

    if (!parameterValid()) {
        alert("Atur parameter terlebih dahulu.");
        return;
    }

    if (!berjalan) {
        alert("Jalankan simulasi terlebih dahulu.");
        return;
    }

    if (pengukuranAktif) {
        alert("Pengukuran sedang berlangsung.");
        return;
    }

    pengukuranAktif = true;

    waktuAwalPengukuran = null;
    jumlahGetaranTerukur = 0;

    sudutSebelumnya = hitungSimpangan(waktu);

    pesanParameter.textContent =
        "Pengukuran dimulai. Menunggu 10 getaran penuh...";

    tombolCatat.disabled = true;

}


function periksaPengukuran() {

    if (!pengukuranAktif) return;

    const sudutSekarang = hitungSimpangan(waktu);

    // Mendeteksi bandul melewati titik keseimbangan
    // dari arah positif menuju arah negatif.

    if (
        sudutSebelumnya > 0 &&
        sudutSekarang <= 0
    ) {

        if (waktuAwalPengukuran === null) {

            waktuAwalPengukuran = waktu;

        } else {

            jumlahGetaranTerukur++;

            pesanParameter.textContent =
                "Getaran terukur: " +
                jumlahGetaranTerukur +
                " dari " +
                targetGetaran;

            if (jumlahGetaranTerukur >= targetGetaran) {
                selesaiPengukuran();
            }

        }

    }

    sudutSebelumnya = sudutSekarang;

}


function selesaiPengukuran() {

    pengukuranAktif = false;

    const waktuTotal = waktu - waktuAwalPengukuran;

    // Mengoreksi kecepatan animasi agar
    // periode tetap dalam satuan waktu simulasi.

    const periodeTerukur =
        waktuTotal / targetGetaran / kecepatan;

    const frekuensiTerukur = 1 / periodeTerukur;

    const dataBaru = {

        panjang: panjang,
        sudut: sudutAwal,
        periode: periodeTerukur,
        kuadrat: periodeTerukur * periodeTerukur

    };

    dataPercobaan.push(dataBaru);

    tampilkanTabel();
    gambarGrafikPercobaan();

    tombolCatat.disabled = false;

    pesanParameter.textContent =
        "Pengukuran selesai. Periode rata-rata: " +
        formatAngka(periodeTerukur, 3) +
        " s.";

    alert(
        "PENGUKURAN SELESAI\n\n" +
        "Jumlah getaran: " + targetGetaran + "\n" +
        "Waktu total simulasi: " +
        formatAngka(waktuTotal / kecepatan, 3) + " s\n" +
        "Periode rata-rata: " +
        formatAngka(periodeTerukur, 3) + " s\n" +
        "Frekuensi: " +
        formatAngka(frekuensiTerukur, 3) + " Hz"
    );

}


function resetPengukuran() {

    pengukuranAktif = false;
    waktuAwalPengukuran = null;
    jumlahGetaranTerukur = 0;

    tombolCatat.disabled = !parameterValid();

}


function catatData() {
    mulaiPengukuran();
}


tombolCatat.addEventListener("click", catatData);


// ==========================================
// MENAMPILKAN TABEL DATA
// ==========================================

function tampilkanTabel() {

    isiTabelData.innerHTML = "";

    if (dataPercobaan.length === 0) {

        isiTabelData.innerHTML = `
            <tr class="baris-kosong">
                <td colspan="5">
                    Belum ada data. Jalankan simulasi dan catat hasil percobaan.
                </td>
            </tr>
        `;

        return;

    }

    dataPercobaan.forEach(function(data, indeks) {

        const baris = document.createElement("tr");

        const isi = [
            indeks + 1,
            formatAngka(data.panjang, 2),
            data.sudut,
            formatAngka(data.periode, 3),
            formatAngka(data.kuadrat, 3)
        ];

        isi.forEach(function(nilai) {

            const sel = document.createElement("td");

            sel.textContent = nilai;
            baris.appendChild(sel);

        });

        isiTabelData.appendChild(baris);

    });

}


// ==========================================
// GRAFIK T² TERHADAP PANJANG TALI
// ==========================================

function gambarGrafikPercobaan() {

    const w = grafikPercobaan.width;
    const h = grafikPercobaan.height;

    ctxPercobaan.clearRect(0, 0, w, h);

    ctxPercobaan.fillStyle = "#fbfdff";
    ctxPercobaan.fillRect(0, 0, w, h);

    const kiri = 75;
    const kanan = w - 35;
    const atas = 30;
    const bawah = h - 55;

    const lebar = kanan - kiri;
    const tinggi = bawah - atas;

    const panjangMaksimum = Math.max(
        2,
        ...dataPercobaan.map(d => d.panjang)
    );

    const kuadratMaksimum = Math.max(
        4 * Math.PI * Math.PI * panjangMaksimum / gravitasi,
        ...dataPercobaan.map(d => d.kuadrat),
        1
    ) * 1.15;

    // Garis kisi

    ctxPercobaan.strokeStyle = "#e7edf5";
    ctxPercobaan.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {

        const y = atas + tinggi * i / 5;

        ctxPercobaan.beginPath();
        ctxPercobaan.moveTo(kiri, y);
        ctxPercobaan.lineTo(kanan, y);
        ctxPercobaan.stroke();

    }

    for (let i = 0; i <= 5; i++) {

        const x = kiri + lebar * i / 5;

        ctxPercobaan.beginPath();
        ctxPercobaan.moveTo(x, atas);
        ctxPercobaan.lineTo(x, bawah);
        ctxPercobaan.stroke();

    }

    // Sumbu

    ctxPercobaan.strokeStyle = "#8296ad";
    ctxPercobaan.lineWidth = 1.5;

    ctxPercobaan.beginPath();
    ctxPercobaan.moveTo(kiri, atas);
    ctxPercobaan.lineTo(kiri, bawah);
    ctxPercobaan.lineTo(kanan, bawah);
    ctxPercobaan.stroke();

    // Label

    ctxPercobaan.fillStyle = "#647b94";
    ctxPercobaan.font = "13px Arial";

    ctxPercobaan.fillText("T² (s²)", 14, 22);
    ctxPercobaan.fillText(
        "Panjang tali (m)",
        kanan - 125,
        h - 12
    );

    // Skala Y

    ctxPercobaan.textAlign = "right";
    ctxPercobaan.font = "11px Arial";

    for (let i = 0; i <= 5; i++) {

        const nilai = kuadratMaksimum * (1 - i / 5);
        const y = atas + tinggi * i / 5;

        ctxPercobaan.fillText(
            formatAngka(nilai, 1),
            kiri - 12,
            y + 4
        );

    }

    // Skala X

    ctxPercobaan.textAlign = "center";

    for (let i = 0; i <= 5; i++) {

        const nilai = panjangMaksimum * i / 5;
        const x = kiri + lebar * i / 5;

        ctxPercobaan.fillText(
            formatAngka(nilai, 1),
            x,
            bawah + 20
        );

    }

    ctxPercobaan.textAlign = "left";

    // Garis teori

    const konstanta = 4 * Math.PI * Math.PI / gravitasi;

    ctxPercobaan.beginPath();

    for (let i = 0; i <= 100; i++) {

        const L = panjangMaksimum * i / 100;
        const T2 = konstanta * L;

        const x = kiri + L / panjangMaksimum * lebar;
        const y = bawah - T2 / kuadratMaksimum * tinggi;

        if (i === 0) {
            ctxPercobaan.moveTo(x, y);
        } else {
            ctxPercobaan.lineTo(x, y);
        }

    }

    ctxPercobaan.strokeStyle = "#24b8a5";
    ctxPercobaan.lineWidth = 2.5;
    ctxPercobaan.stroke();

    // Titik data

    dataPercobaan.forEach(function(data) {

        const x = kiri +
            data.panjang / panjangMaksimum * lebar;

        const y = bawah -
            data.kuadrat / kuadratMaksimum * tinggi;

        ctxPercobaan.beginPath();
        ctxPercobaan.arc(x, y, 6, 0, Math.PI * 2);

        ctxPercobaan.fillStyle = "#3987e8";
        ctxPercobaan.fill();

        ctxPercobaan.strokeStyle = "#ffffff";
        ctxPercobaan.lineWidth = 2;
        ctxPercobaan.stroke();

    });

    // Keterangan

    ctxPercobaan.font = "11px Arial";
    ctxPercobaan.fillStyle = "#24a18f";

    ctxPercobaan.fillText(
        "— Garis teori",
        kiri + 15,
        atas + 18
    );

    ctxPercobaan.fillStyle = "#3987e8";

    ctxPercobaan.fillText(
        "● Data percobaan",
        kiri + 125,
        atas + 18
    );

    if (dataPercobaan.length === 0) {

        ctxPercobaan.fillStyle = "#8b9caf";
        ctxPercobaan.textAlign = "center";

        ctxPercobaan.fillText(
            "Belum ada data percobaan yang dicatat.",
            w / 2,
            h / 2
        );

        ctxPercobaan.textAlign = "left";

    }

}


// ==========================================
// MENGHAPUS SEMUA DATA
// ==========================================

tombolHapusData.addEventListener("click", function() {

    if (dataPercobaan.length === 0) {
        alert("Belum ada data yang dapat dihapus.");
        return;
    }

    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus semua data percobaan?"
    );

    if (konfirmasi) {

        dataPercobaan = [];

        tampilkanTabel();
        gambarGrafikPercobaan();

    }

});


// ==========================================
// PERSIAPAN AWAL APLIKASI
// ==========================================

function persiapanAwal() {

    panjang = Number(panjangInput.value);
    sudutAwal = Number(sudutInput.value);
    kecepatan = Number(kecepatanInput.value);

    waktu = 0;

    nilaiPanjang.textContent = formatAngka(panjang, 2);
    nilaiSudut.textContent = sudutAwal;
    nilaiKecepatan.textContent = kecepatan;

    nilaiPeriode.textContent = "—";
    nilaiFrekuensi.textContent = "—";

    waktuSimulasi.textContent = "0.00";

    tombolMulai.disabled = true;
    tombolCatat.disabled = true;

    gambarBandul();
    gambarGrafikGerak();
    gambarGrafikPercobaan();

    tampilkanTabel();

}

persiapanAwal();
