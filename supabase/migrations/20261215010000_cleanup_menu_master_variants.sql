-- Rapikan data master menu: gabungkan duplikat, lengkapi varian, dan hapus
-- opsi varian hasil uji coba.

begin;

-- Kopi Hitam Original: ukuran + penyajian. "Kopi Es" (id 22) digabung.
update public.menu
set
  nama = 'Kopi Hitam Original',
  deskripsi = 'Panas/Dingin (Kecil/Besar)',
  harga = 20000,
  variants = '[
    {"name":"Ukuran","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":5000}]},
    {"name":"Penyajian","options":[{"name":"Hangat","priceAdjustment":0},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  updated_at = now()
where id = 5;

-- Kopi Susu: ukuran + penyajian. "Kopi Susu Es" (id 23) digabung.
update public.menu
set
  nama = 'Kopi Susu',
  deskripsi = 'Panas/Dingin (Kecil/Besar)',
  harga = 23000,
  variants = '[
    {"name":"Ukuran","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":5000}]},
    {"name":"Penyajian","options":[{"name":"Hangat","priceAdjustment":0},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  updated_at = now()
where id = 6;

-- Kopi Telur: jumlah telur, menggantikan grup uji coba "dds"/"dfdf".
update public.menu
set
  deskripsi = 'Pilih jumlah telur untuk racikan kopi telur.',
  harga = 30000,
  variants = '[
    {"name":"Jumlah telur","options":[{"name":"1 telur","priceAdjustment":0},{"name":"2 telur","priceAdjustment":5000},{"name":"3 telur","priceAdjustment":10000}]}
  ]'::jsonb,
  updated_at = now()
where id = 24;

-- Teh Susu: ukuran + penyajian dengan harga wajar.
update public.menu
set
  variants = '[
    {"name":"Ukuran","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":3000}]},
    {"name":"Penyajian","options":[{"name":"Hangat","priceAdjustment":0},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  updated_at = now()
where id = 2;

-- Teh: ukuran + penyajian, menggantikan nominal uji coba.
update public.menu
set
  variants = '[
    {"name":"Ukuran","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":3000}]},
    {"name":"Penyajian","options":[{"name":"Hangat","priceAdjustment":0},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  updated_at = now()
where id = 25;

-- Jeruk Segar: "Jeruk Hangat Tradisional" (id 10) digabung sebagai penyajian.
update public.menu
set
  nama = 'Jeruk Segar',
  deskripsi = 'Jeruk peras asli, tersedia hangat atau dingin.',
  harga = 15000,
  variants = '[
    {"name":"Penyajian","options":[{"name":"Hangat","priceAdjustment":0},{"name":"Es","priceAdjustment":0}]}
  ]'::jsonb,
  updated_at = now()
where id = 9;

-- Milo: nama dirapikan karena pilihan panas/es sudah menjadi varian.
update public.menu
set
  nama = 'Milo',
  deskripsi = 'Milo klasik, tersedia panas atau es.',
  harga = 8000,
  variants = '[
    {"name":"Penyajian","options":[{"name":"Hangat","priceAdjustment":0},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  updated_at = now()
where id = 11;

-- Siomay: pilihan rebus/goreng dipindahkan dari nama ke varian.
update public.menu
set
  nama = 'Siomay',
  variants = '[
    {"name":"Penyajian","options":[{"name":"Rebus","priceAdjustment":0},{"name":"Goreng","priceAdjustment":0}]}
  ]'::jsonb,
  updated_at = now()
where id = 18;

-- Perbaikan label dan kapitalisasi.
update public.menu
set nama = 'Telur Setengah Matang', updated_at = now()
where id = 13;

update public.menu
set nama = 'Singkong Goreng', updated_at = now()
where id = 4;

-- Pindahkan favorit dari item duplikat ke item utama sebelum menghapus.
insert into public.favorites (visitor_id, menu_id, created_at)
select visitor_id, 5, created_at from public.favorites where menu_id = 22
on conflict (visitor_id, menu_id) do nothing;

insert into public.favorites (visitor_id, menu_id, created_at)
select visitor_id, 6, created_at from public.favorites where menu_id = 23
on conflict (visitor_id, menu_id) do nothing;

insert into public.favorites (visitor_id, menu_id, created_at)
select visitor_id, 9, created_at from public.favorites where menu_id = 10
on conflict (visitor_id, menu_id) do nothing;

delete from public.menu where id in (22, 23, 10);

commit;
