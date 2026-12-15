-- Sinkronkan katalog menu dengan MENU.md: nama, harga, varian, dan urutan.

begin;

-- Kategori Milo dipisahkan dari kategori minuman lain.
insert into public.kategori_menu (nama, urutan, aktif)
select 'Milo', 4, true
where not exists (
  select 1 from public.kategori_menu where lower(nama) = 'milo'
);

update public.kategori_menu
set urutan = 4, aktif = true
where lower(nama) = 'milo';

update public.kategori_menu
set urutan = 5
where lower(nama) = 'makanan & kudapan';

-- Kopi
update public.menu
set
  nama = 'Kopi Hitam Ori',
  deskripsi = 'Panas atau dingin, tersedia kecil, besar, atau es.',
  harga = 20000,
  variants = '[
    {"name":"Varian","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":2000},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  urutan = 1,
  aktif = true,
  updated_at = now()
where id = 5;

update public.menu
set
  nama = 'Kopi Susu',
  deskripsi = 'Kopi susu panas atau dingin, tersedia kecil, besar, atau es.',
  harga = 23000,
  variants = '[
    {"name":"Varian","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":2000},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  urutan = 2,
  aktif = true,
  updated_at = now()
where id = 6;

update public.menu
set
  nama = 'Kopi Telur',
  deskripsi = 'Kopi telur dengan pilihan 1, 2, atau 3 telur.',
  harga = 30000,
  variants = '[
    {"name":"Jumlah telur","options":[{"name":"1 Telur","priceAdjustment":0},{"name":"2 Telur","priceAdjustment":3000},{"name":"3 Telur","priceAdjustment":6000}]}
  ]'::jsonb,
  urutan = 3,
  aktif = true,
  updated_at = now()
where id = 24;

-- Teh
update public.menu
set
  nama = 'Teh',
  deskripsi = 'Teh panas atau es, tersedia kecil dan besar.',
  harga = 10000,
  variants = '[
    {"name":"Varian","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":2000},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  urutan = 1,
  aktif = true,
  updated_at = now()
where id = 25;

update public.menu
set
  nama = 'Teh Susu',
  deskripsi = 'Teh susu panas atau es, tersedia kecil dan besar.',
  harga = 17000,
  variants = '[
    {"name":"Varian","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":2000},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  urutan = 2,
  aktif = true,
  updated_at = now()
where id = 2;

update public.menu
set
  nama = 'Lemon Tea Es',
  deskripsi = 'Lemon tea dingin yang segar.',
  harga = 15000,
  variants = '[]'::jsonb,
  urutan = 3,
  aktif = true,
  updated_at = now()
where id = 21;

update public.menu
set
  nama = 'Ci Wa Cing',
  deskripsi = 'Racikan segar herbal khas warkop, manis menyegarkan.',
  harga = 15000,
  variants = '[]'::jsonb,
  urutan = 4,
  aktif = true,
  updated_at = now()
where id = 8;

-- Jeruk
update public.menu
set
  nama = 'Es Jeruk',
  deskripsi = 'Jeruk peras asli, dingin dan segar.',
  harga = 15000,
  variants = '[]'::jsonb,
  urutan = 1,
  aktif = true,
  updated_at = now()
where id = 9;

insert into public.menu (
  kategori_id, nama, deskripsi, harga, urutan, aktif, is_favorit, tags, variants
)
select 3, 'Jeruk Hangat', 'Jeruk peras hangat dengan sentuhan gula batu.', 13000, 2, true, false, '#Hangat', '[]'::jsonb
where not exists (
  select 1 from public.menu where lower(nama) = 'jeruk hangat'
);

update public.menu
set
  deskripsi = 'Jeruk peras hangat dengan sentuhan gula batu.',
  harga = 13000,
  variants = '[]'::jsonb,
  kategori_id = 3,
  urutan = 2,
  aktif = true,
  updated_at = now()
where lower(nama) = 'jeruk hangat';

-- Milo
update public.menu
set
  nama = 'Milo',
  deskripsi = 'Milo klasik, tersedia panas atau es.',
  harga = 15000,
  variants = '[
    {"name":"Varian","options":[{"name":"Kecil","priceAdjustment":0},{"name":"Besar","priceAdjustment":2000},{"name":"Es","priceAdjustment":2000}]}
  ]'::jsonb,
  kategori_id = (select id from public.kategori_menu where lower(nama) = 'milo' order by id limit 1),
  urutan = 1,
  aktif = true,
  updated_at = now()
where id = 11;

update public.menu
set
  nama = 'Es Melon You C',
  deskripsi = 'Minuman melon segar dengan perpaduan rasa manis dan sensasi menyegarkan.',
  harga = 17000,
  variants = '[]'::jsonb,
  kategori_id = (select id from public.kategori_menu where lower(nama) = 'milo' order by id limit 1),
  urutan = 2,
  aktif = true,
  updated_at = now()
where id = 20;

-- Makanan
update public.menu
set
  nama = 'Roti Bakar Srikaya',
  harga = 18000,
  variants = '[]'::jsonb,
  urutan = 1,
  aktif = true,
  updated_at = now()
where id = 12;

update public.menu
set
  nama = 'Roti Telur',
  harga = 18000,
  variants = '[]'::jsonb,
  urutan = 2,
  aktif = true,
  updated_at = now()
where id = 27;

update public.menu
set
  nama = 'Telur 1/2 Matang',
  harga = 10000,
  variants = '[]'::jsonb,
  urutan = 3,
  aktif = true,
  updated_at = now()
where id = 13;

update public.menu
set
  nama = 'Siomay',
  deskripsi = 'Siomay lembut dan gurih, disajikan rebus atau goreng.',
  harga = 20000,
  variants = '[
    {"name":"Penyajian","options":[{"name":"Rebus","priceAdjustment":0},{"name":"Goreng","priceAdjustment":0}]}
  ]'::jsonb,
  urutan = 4,
  aktif = true,
  updated_at = now()
where id = 18;

update public.menu
set
  nama = 'Pisang Goreng',
  harga = 22000,
  variants = '[]'::jsonb,
  urutan = 5,
  aktif = true,
  updated_at = now()
where id = 3;

update public.menu
set
  nama = 'Pisang Keju',
  harga = 25000,
  variants = '[]'::jsonb,
  urutan = 6,
  aktif = true,
  updated_at = now()
where id = 14;

update public.menu
set
  nama = 'Tahu Bakso',
  harga = 20000,
  variants = '[]'::jsonb,
  urutan = 7,
  aktif = true,
  updated_at = now()
where id = 19;

insert into public.menu (
  kategori_id, nama, deskripsi, harga, urutan, aktif, is_favorit, tags, variants
)
select 4, 'Pempek', 'Pempek gurih dengan kuah cuko khas.', 25000, 8, true, false, '#Gorengan', '[]'::jsonb
where not exists (
  select 1 from public.menu where lower(nama) = 'pempek'
);

update public.menu
set
  deskripsi = 'Pempek gurih dengan kuah cuko khas.',
  harga = 25000,
  variants = '[]'::jsonb,
  kategori_id = 4,
  urutan = 8,
  aktif = true,
  updated_at = now()
where lower(nama) = 'pempek';

update public.menu
set
  nama = 'Singkong Goreng',
  harga = 22000,
  variants = '[]'::jsonb,
  urutan = 9,
  aktif = true,
  updated_at = now()
where id = 4;

commit;
