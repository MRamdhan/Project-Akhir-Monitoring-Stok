function login() {
  fetch("http://localhost:3000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: username.value,
      password: password.value
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        localStorage.setItem("login", true);
        window.location = "dashboard.html";
      } else {
        alert("Login gagal!");
      }
    });
}
function logout() {
  localStorage.removeItem('user');

  // tanda bahwa user baru saja logout
  localStorage.setItem('logout', 'success');

  window.location.href = 'login.html';
}

