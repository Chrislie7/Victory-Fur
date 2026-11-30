create table if not exists public.items (
  id bigint generated always as identity primary key,
  sku_or_code text not null unique,
  name text not null,
  category text not null default 'Furniture',
  stock_qty integer not null default 0,
  min_stock_alert integer not null default 2,
  unit_price bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id bigint generated always as identity primary key,
  item_id bigint not null references public.items(id) on delete cascade,
  type text not null check (type in ('IN', 'OUT')),
  qty integer not null,
  note text,
  receipt_photo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.items (sku_or_code, name, category, stock_qty, min_stock_alert, unit_price)
values
  ('FRN-001', 'Sofa L Minimalis Abu', 'Sofa', 5, 2, 4250000),
  ('FRN-002', 'Meja Makan Kayu Jati 6 Kursi', 'Meja & Kursi', 2, 2, 6800000),
  ('FRN-003', 'Lemari Pakaian 3 Pintu Sliding', 'Lemari', 4, 2, 3100000),
  ('FRN-004', 'Kasur Springbed Queen 160x200', 'Kasur', 1, 2, 2750000)
on conflict (sku_or_code) do nothing;

insert into public.notifications (title, message, is_read)
select 'Stok Kasur Menipis', 'Kasur Springbed Queen 160x200 tersisa 1 unit (batas aman 2 unit).', false
where not exists (select 1 from public.notifications);
