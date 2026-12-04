import { supabase, ADMIN_EMAIL } from './supabase.js';
const loginForm = document.getElementById('loginForm');
const toolsPanel = document.getElementById('adminTools');
const note = document.getElementById('adminNote');
const uploadForm = document.getElementById('uploadForm');
const profileForm = document.getElementById('profileForm');
const profileFile = document.getElementById('profileFile');
const fileInput = document.getElementById('adminFiles');
const fileList = document.getElementById('adminFileList');
const messageList = document.getElementById('messageList');
const MAX_FILE_SIZE = 25 * 1024 * 1024;

function showNote(message) { note.textContent = message; }
function safeName(name) { return name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-'); }
function addTextCard(parent, title, detail, link) {
  const card = document.createElement('article'); card.className = 'admin-item';
  const strong = document.createElement('b'); strong.textContent = title;
  const small = document.createElement('small'); small.textContent = detail;
  card.append(strong, small);
  if (link) { const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Open / download ↗'; card.append(a); }
  parent.append(card); return card;
}
async function refreshFiles() {
  fileList.replaceChildren();
  const { data, error } = await supabase.storage.from('portfolio-media').list('gallery', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) { showNote(`Could not load files: ${error.message}`); return; }
  if (!data?.length) { fileList.textContent = 'No files uploaded yet.'; return; }
  for (const file of data) {
    if (!file.name || file.name === '.emptyFolderPlaceholder') continue;
    const path = `gallery/${file.name}`;
    const { data: publicData } = supabase.storage.from('portfolio-media').getPublicUrl(path);
    const card = addTextCard(fileList, file.name, 'Stored in Supabase Storage', publicData?.publicUrl);
    const del = document.createElement('button'); del.className = 'button secondary'; del.type = 'button'; del.textContent = 'Delete';
    del.addEventListener('click', async () => {
      if (!confirm(`Delete ${file.name}?`)) return;
      const { error: deleteError } = await supabase.storage.from('portfolio-media').remove([path]);
      if (deleteError) showNote(`Delete failed: ${deleteError.message}`); else { showNote('File deleted.'); await refreshFiles(); }
    }); card.append(del);
  }
}
async function refreshMessages() {
  messageList.replaceChildren();
  const { data, error } = await supabase.from('visitor_messages').select('id,name,email,message,created_at').order('created_at', { ascending: false }).limit(100);
  if (error) { messageList.textContent = `Could not load messages: ${error.message}`; return; }
  if (!data?.length) { messageList.textContent = 'No visitor messages yet.'; return; }
  for (const msg of data) {
    const card = addTextCard(messageList, msg.name, `${msg.email} · ${new Date(msg.created_at).toLocaleString()}`);
    const body = document.createElement('p'); body.textContent = msg.message; card.append(body);
  }
}
async function checkSession() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    loginForm.hidden = true; toolsPanel.hidden = false; showNote('Signed in. You can now manage portfolio files and messages.');
    await Promise.all([refreshFiles(), refreshMessages()]);
  } else { loginForm.hidden = false; toolsPanel.hidden = true; }
}
loginForm.addEventListener('submit', async event => {
  event.preventDefault(); const fd = new FormData(loginForm);
  const email = String(fd.get('email') || '').trim(); const password = String(fd.get('password') || '');
  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) { showNote('This account is not authorized as the portfolio administrator.'); return; }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) { showNote(`Sign-in failed: ${error.message}`); return; }
  await checkSession();
});
profileForm.addEventListener('submit', async event => {
  event.preventDefault(); const file = profileFile.files[0];
  if (!file || !file.type.startsWith('image/')) { showNote('Choose a valid image file.'); return; }
  if (file.size > MAX_FILE_SIZE) { showNote('Profile image must be 25 MB or smaller.'); return; }
  const extension = safeName(file.name.split('.').pop() || 'jpg');
  const { error } = await supabase.storage.from('portfolio-media').upload(`profile/profile.${extension}`, file, { upsert: true, contentType: file.type });
  if (error) showNote(`Profile photo update failed: ${error.message}`);
  else { profileForm.reset(); showNote('Profile photo updated.'); }
});
uploadForm.addEventListener('submit', async event => {
  event.preventDefault(); const files = [...fileInput.files];
  if (!files.length) return;
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) { showNote(`${file.name} is larger than 25 MB. It was skipped.`); continue; }
    const path = `${Date.now()}-${safeName(file.name)}`;
    const { error } = await supabase.storage.from('portfolio-media').upload(`gallery/${path}`, file, { upsert: false, contentType: file.type || 'application/octet-stream' });
    if (error) { showNote(`Upload failed for ${file.name}: ${error.message}`); return; }
  }
  fileInput.value = ''; showNote('Upload completed.'); await refreshFiles();
});
document.getElementById('signOut').addEventListener('click', async () => { await supabase.auth.signOut(); await checkSession(); showNote('You are signed out.'); });
checkSession();
