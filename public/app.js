const api = {
  login: '/login',
  adminLogin: '/admin/login',
  dashboard: '/dashboard.html'
};

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const code = document.getElementById('code').value.trim();
  const res = await fetch(api.login, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ username, code }) });
  const data = await res.json();
  if (!res.ok) { document.getElementById('msg').textContent = data.error || 'Login failed'; return; }
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  window.location.href = api.dashboard;
});

document.getElementById('adminLogin').addEventListener('click', async () => {
  const code = prompt('Enter admin code');
  if (!code) return;
  const res = await fetch(api.adminLogin, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ code }) });
  const data = await res.json();
  if (!res.ok) { document.getElementById('msg').textContent = data.error || 'Admin login failed'; return; }
  localStorage.setItem('token', data.token);
  window.location.href = '/admin.html';
});
