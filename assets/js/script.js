
// Nama sekolah dapat diganti sesuai sekolah masing-masing.
const namaSekolah = "SMK IDN Boarding School";

const STORAGE_KEY = "ereport_sarpras";
const THEME_KEY = "ereport_theme";

// Mengambil data laporan dari localStorage.
const dataAwal = [
    {
        id: 1001,
        pelapor: "Ahmad",
        kategori: "Fasilitas & Lingkungan",
        prioritas: "Sedang",
        lokasi: "Ruang Kelas X",
        judul: "Lampu kelas mati",
        deskripsi: "Dua lampu di ruang kelas tidak menyala.",
        tanggal: new Date().toLocaleDateString("id-ID"),
        status: "Menunggu"
    },
    {
        id: 1002,
        pelapor: "Nadia",
        kategori: "Kebersihan & Taman",
        prioritas: "Rendah",
        lokasi: "Taman Sekolah",
        judul: "Tempat sampah penuh",
        deskripsi: "Tempat sampah dekat taman perlu dibersihkan.",
        tanggal: new Date().toLocaleDateString("id-ID"),
        status: "Diproses"
    }
];

let laporan = JSON.parse(localStorage.getItem(STORAGE_KEY)) || dataAwal;
let sedangEdit = null;

// Menyimpan data laporan ke localStorage.
function simpanData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(laporan));
}

// Menampilkan notifikasi kepada pengguna.
function tampilkanNotif(pesan, tipe = "success") {
    const notifBox = document.getElementById("notifBox");

    notifBox.textContent = pesan;
    notifBox.className = `notif-banner show ${tipe}`;

    // Menghilangkan notifikasi setelah 3 detik.
    setTimeout(() => {
        notifBox.classList.remove("show");
    }, 3000);
}

// Membuat badge prioritas menggunakan switch-case.
function badgePrioritas(prioritas) {
    let kelas = "";

    switch (prioritas) {
        case "Rendah":
            kelas = "priority-rendah";
            break;

        case "Sedang":
            kelas = "priority-sedang";
            break;

        case "Darurat":
            kelas = "priority-darurat";
            break;

        default:
            kelas = "priority-rendah";
    }

    return `<span class="badge ${kelas}">${prioritas}</span>`;
}

// Membuat badge status laporan.
function badgeStatus(status) {
    return `<span class="badge status-${status.toLowerCase()}">${status}</span>`;
}

// Menampilkan laporan ke dalam tabel.
function tampilkanLaporan() {
    const kataKunci = document.getElementById("searchBox").value.toLowerCase();
    const filterStatus = document.getElementById("statusFilter").value;
    const filterKategori = document.getElementById("categoryFilter").value;

    // Menggunakan filter() dan operator && untuk menyaring laporan.
    const hasilFilter = laporan.filter(item => {
        const cocokCari =
            item.judul.toLowerCase().includes(kataKunci) ||
            item.pelapor.toLowerCase().includes(kataKunci) ||
            item.lokasi.toLowerCase().includes(kataKunci);

        const cocokStatus =
            filterStatus === "SEMUA" || item.status === filterStatus;

        const cocokKategori =
            filterKategori === "SEMUA" || item.kategori === filterKategori;

        return cocokCari && cocokStatus && cocokKategori;
    });

    // Menggunakan map() untuk membuat baris tabel.
    document.getElementById("reportTableBody").innerHTML =
        hasilFilter.map(item => `
            <tr>
                <td>
                    <strong>#${item.id}</strong>
                    <div class="muted">${item.tanggal}</div>
                </td>

                <td>
                    <div class="report-title">${item.judul}</div>
                    <div class="muted">${item.kategori}</div>
                    <div class="muted">${item.lokasi}</div>
                    <div class="muted">${item.deskripsi}</div>
                </td>

                <td>${item.pelapor}</td>

                <td>${badgePrioritas(item.prioritas)}</td>

                <td>
                    ${badgeStatus(item.status)}

                    <select class="status-select"
                        onchange="ubahStatus(${item.id}, this.value)">

                        <option value="Menunggu"
                            ${item.status === "Menunggu" ? "selected" : ""}>
                            Menunggu
                        </option>

                        <option value="Diproses"
                            ${item.status === "Diproses" ? "selected" : ""}>
                            Diproses
                        </option>

                        <option value="Selesai"
                            ${item.status === "Selesai" ? "selected" : ""}>
                            Selesai
                        </option>

                    </select>
                </td>

                <td>
                    <div class="table-actions">
                        <button class="small-btn edit"
                            onclick="editLaporan(${item.id})">
                            Edit
                        </button>

                        <button class="small-btn delete"
                            onclick="hapusLaporan(${item.id})">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");

    if (hasilFilter.length === 0) {
        document.getElementById("reportTableBody").innerHTML =
            `<tr><td colspan="6">Tidak ada laporan ditemukan.</td></tr>`;
    }

    document.getElementById("infoRingkasMap").textContent =
        `Menampilkan ${hasilFilter.length} dari ${laporan.length} laporan.`;

    perbaruiStatistik();
}

// Memperbarui statistik laporan.
function perbaruiStatistik() {
    const total = laporan.length;

    const menunggu = laporan.filter(item =>
        item.status === "Menunggu"
    ).length;

    const diproses = laporan.filter(item =>
        item.status === "Diproses"
    ).length;

    const selesai = laporan.filter(item =>
        item.status === "Selesai"
    ).length;

    // Menghitung persentase laporan selesai.
    const persen = total === 0 ? 0 : Math.round((selesai / total) * 100);

    document.getElementById("totalCount").textContent = total;
    document.getElementById("waitCount").textContent = menunggu;
    document.getElementById("procCount").textContent = diproses;
    document.getElementById("doneCount").textContent = selesai;
    document.getElementById("percentDone").textContent =
        `${persen}% terselesaikan`;
}

// Menangani pengiriman formulir.
document.getElementById("reportForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const pelapor = document.getElementById("pelapor").value.trim();
    const kategori = document.getElementById("kategori").value;
    const prioritas = document.getElementById("prioritas").value;
    const lokasi = document.getElementById("lokasi").value.trim();
    const judul = document.getElementById("judul").value.trim();
    const deskripsi = document.getElementById("deskripsi").value.trim();

    // Validasi formulir menggunakan if-else.
    if (!pelapor || !lokasi || !judul || !deskripsi) {
        tampilkanNotif("Semua kolom wajib diisi!", "error");
        return;
    }

    if (judul.length < 5) {
        tampilkanNotif("Judul minimal 5 karakter!", "error");
        return;
    }

    if (deskripsi.length < 10) {
        tampilkanNotif("Deskripsi minimal 10 karakter!", "error");
        return;
    }

    if (sedangEdit !== null) {
        // Memperbarui laporan yang sedang diedit.
        const index = laporan.findIndex(item => item.id === sedangEdit);

        if (index !== -1) {
            laporan[index] = {
                ...laporan[index],
                pelapor,
                kategori,
                prioritas,
                lokasi,
                judul,
                deskripsi
            };
        }

        tampilkanNotif("Laporan berhasil diperbarui!");
        batalEdit();

    } else {
        // Membuat object laporan baru.
        const laporanBaru = {
            id: Date.now(),
            pelapor,
            kategori,
            prioritas,
            lokasi,
            judul,
            deskripsi,
            tanggal: new Date().toLocaleDateString("id-ID"),
            status: "Menunggu"
        };

        // Memasukkan laporan ke array menggunakan push().
        laporan.push(laporanBaru);

        tampilkanNotif("Laporan berhasil dikirim!");
    }

    simpanData();
    this.reset();
    perbaruiCounter();
    tampilkanLaporan();
});

// Mengedit laporan yang dipilih.
function editLaporan(id) {
    const item = laporan.find(data => data.id === id);

    if (!item) return;

    sedangEdit = id;

    document.getElementById("pelapor").value = item.pelapor;
    document.getElementById("kategori").value = item.kategori;
    document.getElementById("prioritas").value = item.prioritas;
    document.getElementById("lokasi").value = item.lokasi;
    document.getElementById("judul").value = item.judul;
    document.getElementById("deskripsi").value = item.deskripsi;

    document.getElementById("formTitle").textContent = "Edit Laporan";
    document.getElementById("submitBtn").textContent = "Simpan Perubahan";
    document.getElementById("cancelEditBtn").hidden = false;

    perbaruiCounter();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Membatalkan mode edit.
function batalEdit() {
    sedangEdit = null;

    document.getElementById("reportForm").reset();
    document.getElementById("formTitle").textContent = "Buat Laporan Baru";
    document.getElementById("submitBtn").textContent = "+ Kirim Laporan";
    document.getElementById("cancelEditBtn").hidden = true;

    perbaruiCounter();
}

document.getElementById("cancelEditBtn").addEventListener("click", batalEdit);

// Mengubah status laporan.
function ubahStatus(id, statusBaru) {
    const item = laporan.find(data => data.id === id);

    if (item) {
        item.status = statusBaru;
        simpanData();
        tampilkanLaporan();
    }
}

// Menghapus laporan berdasarkan ID.
function hapusLaporan(id) {
    if (!confirm("Apakah kamu yakin ingin menghapus laporan ini?")) {
        return;
    }

    laporan = laporan.filter(item => item.id !== id);

    simpanData();
    tampilkanLaporan();
    tampilkanNotif("Laporan berhasil dihapus!");
}

// Membersihkan seluruh laporan yang sudah selesai.
document.getElementById("clearDoneBtn").addEventListener("click", function() {
    const jumlahSelesai = laporan.filter(item =>
        item.status === "Selesai"
    ).length;

    if (jumlahSelesai === 0) {
        tampilkanNotif("Belum ada laporan yang selesai.", "error");
        return;
    }

    if (confirm("Hapus semua laporan yang sudah selesai?")) {
        // Filter menyisakan laporan yang belum selesai.
        laporan = laporan.filter(item => item.status !== "Selesai");

        simpanData();
        tampilkanLaporan();
        tampilkanNotif("Laporan selesai berhasil dibersihkan!");
    }
});

// Menghapus laporan terakhir menggunakan pop().
document.getElementById("popBtn").addEventListener("click", function() {
    if (laporan.length === 0) {
        tampilkanNotif("Tidak ada laporan untuk dihapus.", "error");
        return;
    }

    laporan.pop();

    simpanData();
    tampilkanLaporan();
    tampilkanNotif("Laporan terakhir berhasil dihapus!");
});

// Mengembalikan data ke data awal.
document.getElementById("resetBtn").addEventListener("click", function() {
    if (confirm("Reset seluruh laporan ke data awal?")) {
        laporan = [...dataAwal];

        simpanData();
        tampilkanLaporan();
        tampilkanNotif("Data berhasil direset!");
    }
});

// Menghitung karakter deskripsi secara real-time.
function perbaruiCounter() {
    const deskripsi = document.getElementById("deskripsi");
    const counter = document.getElementById("charCount");

    const jumlah = deskripsi.value.length;

    counter.textContent = `${jumlah} / 10`;

    if (jumlah < 10) {
        counter.className = "count-low";
    } else {
        counter.className = "count-good";
    }
}

document.getElementById("deskripsi").addEventListener("input", perbaruiCounter);

// Mengaktifkan fitur pencarian dan filter.
["searchBox", "statusFilter", "categoryFilter"].forEach(id => {
    document.getElementById(id).addEventListener("input", tampilkanLaporan);
    document.getElementById(id).addEventListener("change", tampilkanLaporan);
});

// Mengatur navigasi halaman.
document.getElementById("btnNavHome").addEventListener("click", function() {
    gantiHalaman("home");
});

document.getElementById("btnNavGuide").addEventListener("click", function() {
    gantiHalaman("guide");
});

// Berpindah antara halaman beranda dan tentang.
function gantiHalaman(halaman) {
    document.getElementById("pageHome").classList.toggle(
        "active", halaman === "home"
    );

    document.getElementById("pageGuide").classList.toggle(
        "active", halaman === "guide"
    );

    document.getElementById("btnNavHome").classList.toggle(
        "active", halaman === "home"
    );

    document.getElementById("btnNavGuide").classList.toggle(
        "active", halaman === "guide"
    );
}

// Mengatur mode terang dan gelap.
function aturTema(modeGelap) {
    document.body.classList.toggle("dark", modeGelap);

    document.getElementById("themeToggle").textContent =
        modeGelap ? "☀️ Mode Terang" : "🌙 Mode Gelap";

    localStorage.setItem(THEME_KEY, modeGelap ? "dark" : "light");
}

document.getElementById("themeToggle").addEventListener("click", function() {
    const modeGelap = document.body.classList.contains("dark");
    aturTema(!modeGelap);
});

// Menampilkan 15 materi JavaScript menggunakan perulangan for.
const daftarMateri = [
    "1. Variabel let dan const",
    "2. Tipe Data String dan Number",
    "3. Operator Aritmatika",
    "4. Operator Perbandingan",
    "5. Operator Logika",
    "6. If, Else If, Else",
    "7. Switch Case",
    "8. Function",
    "9. Array dan Object",
    "10. Array Push dan Pop",
    "11. Array Map",
    "12. Array Filter",
    "13. DOM dan Event Listener",
    "14. JSON Stringify dan Parse",
    "15. LocalStorage dan Date"
];

const materiContainer = document.getElementById("listMateriContainer");

for (let i = 0; i < daftarMateri.length; i++) {
    materiContainer.innerHTML += `
        <div class="materi-item">${daftarMateri[i]}</div>
    `;
}

// Menghitung sesi kunjungan menggunakan sessionStorage.
let sesi = Number(sessionStorage.getItem("ereport_visit") || 0) + 1;

sessionStorage.setItem("ereport_visit", sesi);

document.getElementById("sessionVisitText").textContent =
    `Sesi Kunjungan: ${sesi}x`;

// Menampilkan nama sekolah pada banner.
document.getElementById("greetingTitle").textContent =
    `Selamat Datang di ${namaSekolah}!`;

// Mengambil tema yang terakhir digunakan.
aturTema(localStorage.getItem(THEME_KEY) === "dark");

// Menampilkan data saat halaman pertama kali dibuka.
simpanData();
perbaruiCounter();
tampilkanLaporan();
