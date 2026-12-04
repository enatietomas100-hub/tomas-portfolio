import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';

// This email must match the administrator email used in supabase_schema.sql.
export const ADMIN_EMAIL = 'enatietomas100@gmail.com';
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const form = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');
const galleryGrid = document.getElementById('galleryGrid');

async function loadProfilePhoto() {
  const profilePhoto = document.getElementById('profilePhoto');
  if (!profilePhoto) return;
  const { data } = await supabase.storage.from('portfolio-media').list('profile', { limit: 20 });
  const latest = (data || []).filter(item => item.name && item.name.startsWith('profile.')).sort((a,b) => (b.updated_at || '').localeCompare(a.updated_at || ''))[0];
  if (!latest) return;
  const { data: urlData } = supabase.storage.from('portfolio-media').getPublicUrl(`profile/${latest.name}`);
  if (urlData?.publicUrl) profilePhoto.src = urlData.publicUrl;
}

async function loadGallery() {
  if (!galleryGrid) return;
  const { data, error } = await supabase.storage.from('portfolio-media').list('gallery', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) { galleryGrid.textContent = 'Gallery files are temporarily unavailable.'; return; }
  galleryGrid.replaceChildren();
  const files = (data || []).filter(file => file.name && file.name !== '.emptyFolderPlaceholder');
  if (!files.length) { const empty = document.createElement('div'); empty.className = 'empty-state'; empty.textContent = 'No published files yet.'; galleryGrid.append(empty); return; }
  for (const file of files) {
    const path = `gallery/${file.name}`;
    const { data: urlData } = supabase.storage.from('portfolio-media').getPublicUrl(path);
    const card = document.createElement('article'); card.className = 'gallery-item';
    if ((file.metadata?.mimetype || '').startsWith('image/')) {
      const img = document.createElement('img'); img.src = urlData.publicUrl; img.alt = file.name; card.append(img);
    } else {
      const preview = document.createElement('div'); preview.className = 'file-preview'; preview.textContent = '▤  FILE'; card.append(preview);
    }
    const name = document.createElement('div'); name.textContent = file.name;
    const link = document.createElement('a'); link.className = 'file-download'; link.href = urlData.publicUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'View / download ↗';
    card.append(name, link); galleryGrid.append(card);
  }
}

if (form) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const button = form.querySelector('button[type="submit"]');
    if (!name || !email || !message) return;
    button.disabled = true; if (formNote) formNote.textContent = 'Sending your message…';
    const { error } = await supabase.from('visitor_messages').insert([{ name, email, message }]);
    if (error) { console.error(error); if (formNote) formNote.textContent = 'Message could not be saved. Please try again later or email the address shown.'; }
    else { form.reset(); if (formNote) formNote.textContent = 'Thank you! Your message was sent successfully.'; }
    button.disabled = false;
  });
}
loadProfilePhoto();
loadGallery();
