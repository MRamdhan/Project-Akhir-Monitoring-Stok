const API = 'http://localhost:3000/barang';

function loadBarang() {
  fetch(API)
    .then(res => res.json())
    .then(data => {
      let html = '';
      data.forEach((b, index) => {
        const stokClass = b.stok <= 5 ? 'stok-habis' : '';

        html += `
        <tr class="${stokClass}">
          <td>${index + 1}</td>
          <td>${b.nama_barang}</td>
          <td>${b.stok <= 5 ? '⚠️ Stok menipis ' : ''}${b.stok}</td>

          <td>${b.satuan}</td>
          <td>
            <button class="btn-show" 
              onclick="showHistory(${b.id}, '${b.nama_barang}')">
              Show History
            </button>
          </td>
        </tr>
        `;

      });

      document.getElementById('dataBarang').innerHTML = html;
      document.getElementById('totalBarang').innerText = data.length;
    });
}

function tambahBarang() {
  fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nama_barang: nama_barang.value,
      stok: stok.value,
      satuan: satuan.value
    })
  }).then(() => {
    loadBarang();
    nama_barang.value = '';
    stok.value = '';
    satuan.value = '';
  });
}

function hapusBarang(id) {
  if (!confirm('Hapus barang?')) return;
  fetch(`${API}/${id}`, { method: 'DELETE' })
    .then(() => loadBarang());
}
function editBarang(id, nama, stok, satuan) {
  document.getElementById('id_barang').value = id;
  document.getElementById('nama_barang').value = nama;
  document.getElementById('stok').value = stok;
  document.getElementById('satuan').value = satuan;

  document.getElementById('btnTambah').style.display = 'none';
  document.getElementById('btnUpdate').style.display = 'inline-block';
}

function updateBarang() {
  const id = document.getElementById('id_barang').value;
  const nama_barang = document.getElementById('nama_barang').value;
  const stok = document.getElementById('stok').value;
  const satuan = document.getElementById('satuan').value;

  fetch(`http://localhost:3000/barang/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nama_barang, stok, satuan })
  })
  .then(() => {
    resetForm();
    loadBarang();
  });
}

function resetForm() {
  document.getElementById('id_barang').value = '';
  document.getElementById('nama_barang').value = '';
  document.getElementById('stok').value = '';
  document.getElementById('satuan').value = '';

  document.getElementById('btnTambah').style.display = 'inline-block';
  document.getElementById('btnUpdate').style.display = 'none';
}

function transaksiStok() {
  const id = document.getElementById('id_barang').value;
  if (!id) return alert('Pilih barang dulu');

  fetch(`${API}/${id}/transaksi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tipe: tipe.value,
      jumlah: Number(jumlah.value),
      keterangan: keterangan.value
    })
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    loadBarang();
    loadChart();
  });
}
function loadHistory(id) {
  fetch(`${API}/${id}/history`)
    .then(res => res.json())
    .then(data => {
      let html = '';
      data.forEach(h => {
        html += `
        <tr>
          <td>${new Date(h.created_at).toLocaleString()}</td>
          <td>${h.nama_barang}</td>
          <td>${h.tipe}</td>
          <td>${h.jumlah}</td>
          <td>${h.keterangan}</td>
        </tr>`;
      });
      document.getElementById('historyStok').innerHTML = html;
    });
}
function showHistory(id, nama) {
  document.getElementById('id_barang').value = id;

  document.getElementById('barangAktif').innerText =
    `Riwayat stok: ${nama}`;

  loadHistory(id);
}
let stokChart;

function loadChart() {
  fetch('http://localhost:3000/barang/grafik/stok')
    .then(res => res.json())
    .then(data => {
      const masuk = data.find(d => d.tipe === 'MASUK')?.total || 0;
      const keluar = data.find(d => d.tipe === 'KELUAR')?.total || 0;

      const ctx = document.getElementById('stokChart');

      if (stokChart) stokChart.destroy();

      stokChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Stok Masuk', 'Stok Keluar'],
          datasets: [{
            label: 'Jumlah Stok',
            data: [masuk, keluar],
            backgroundColor: ['#4CAF50', '#F44336']
          }]
        }
      });
    });
}


loadChart();
loadBarang();