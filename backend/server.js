const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const barangRoutes = require('./routes/barang');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/barang', barangRoutes);

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
