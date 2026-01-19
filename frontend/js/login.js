function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  .then(res => {
    if (!res.ok) throw new Error();
    return res.json();
  })
  .then(data => {
    localStorage.setItem('user', JSON.stringify(data));
    window.location.href = 'dashboard.html';
  })
  .catch(() => {
    document.getElementById('msg').innerText = 'Login gagal';
  });
}
