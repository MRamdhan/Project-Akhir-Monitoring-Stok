const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', (req, res) => {
  db.query('SELECT * FROM barang', (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { nama_barang, stok, satuan } = req.body;
  db.query(
    'INSERT INTO barang (nama_barang, stok, satuan) VALUES (?,?,?)',
    [nama_barang, stok, satuan],
    () => res.json({ message: 'Barang ditambahkan' })
  );
});

router.put('/:id', (req, res) => {
  const { nama_barang, stok, satuan } = req.body;
  db.query(
    'UPDATE barang SET nama_barang=?, stok=?, satuan=? WHERE id=?',
    [nama_barang, stok, satuan, req.params.id],
    () => res.json({ message: 'Barang diupdate' })
  );
});

router.delete('/:id', (req, res) => {
  db.query(
    'DELETE FROM barang WHERE id=?',
    [req.params.id],
    () => res.json({ message: 'Barang dihapus' })
  );
});

router.post('/:id/transaksi', (req, res) => {
  const { tipe, jumlah, keterangan } = req.body;
  const id = req.params.id;

  db.query('SELECT stok FROM barang WHERE id=?', [id], (err, rows) => {
    if (err) return res.status(500).json(err);
    if (!rows.length) return res.status(404).json({ message: 'Barang tidak ada' });

    let stokBaru =
      tipe === 'MASUK'
        ? rows[0].stok + jumlah
        : rows[0].stok - jumlah;

    if (stokBaru < 0) {
      return res.status(400).json({ message: 'Stok tidak cukup' });
    }

    db.query('UPDATE barang SET stok=? WHERE id=?', [stokBaru, id]);

    db.query(
      'INSERT INTO stok_history (barang_id, tipe, jumlah, keterangan) VALUES (?,?,?,?)',
      [id, tipe, jumlah, keterangan],
      () => res.json({ message: 'Transaksi berhasil' })
    );
  });
});

router.get('/:id/history', (req, res) => {
  db.query(
    `SELECT h.*, b.nama_barang
     FROM stok_history h
     JOIN barang b ON h.barang_id = b.id
     WHERE barang_id=?
     ORDER BY h.created_at DESC`,
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});

router.get('/grafik/stok', (req, res) => {
  db.query(`
    SELECT tipe, SUM(jumlah) AS total
    FROM stok_history
    GROUP BY tipe
  `, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

module.exports = router;
