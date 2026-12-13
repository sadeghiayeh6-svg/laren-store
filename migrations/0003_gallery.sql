-- Gallery Laren catalog and cash-on-delivery orders.
-- Prices are null until the shop sets them. No invented addresses or rates.

drop table if exists return_requests cascade;
drop table if exists payments cascade;
drop table if exists order_items cascade;
drop table if exists orders cascade;
drop table if exists branch_inventory cascade;
drop table if exists reviews cascade;
drop table if exists wishlist_items cascade;
drop table if exists wishlists cascade;
drop table if exists cart_items cascade;
drop table if exists carts cascade;
drop table if exists addresses cascade;
drop table if exists discounts cascade;
drop table if exists newsletter_subscribers cascade;
drop table if exists contact_messages cascade;
drop table if exists store_events cascade;
drop table if exists audit_logs cascade;
drop table if exists staff_roles cascade;
drop table if exists product_variants cascade;
drop table if exists products cascade;
drop table if exists collections cascade;
drop table if exists categories cascade;
drop table if exists branches cascade;
drop table if exists shop_settings cascade;

create table categories (
  id serial primary key,
  slug text unique not null,
  name_fa text not null,
  name_en text not null,
  blurb_fa text not null default '',
  coming_soon boolean not null default false,
  sort int not null default 0
);

create table products (
  id serial primary key,
  slug text unique not null,
  sku text not null,
  name_fa text not null,
  name_en text not null,
  description_fa text not null,
  category_id int not null references categories (id),
  fabric_fa text not null default '',
  fit_fa text not null default '',
  length_note_fa text not null default '',
  color_mode text not null default 'note',
  color_count int,
  price_toman int,
  is_new boolean not null default false,
  available boolean not null default true,
  image text not null default '',
  sort int not null default 0,
  constraint products_color_mode check (color_mode in ('choice', 'note')),
  constraint products_price_nonneg check (price_toman is null or price_toman >= 0)
);

create table product_variants (
  id serial primary key,
  product_id int not null references products (id) on delete cascade,
  size_label text not null,
  color_fa text not null default '',
  length_label text not null default '',
  sku text not null,
  stock int,
  active boolean not null default true,
  unique (product_id, size_label, color_fa, length_label),
  constraint variants_stock_nonneg check (stock is null or stock >= 0)
);

create table orders (
  id serial primary key,
  code text unique not null,
  user_id text,
  customer_name text not null,
  phone text not null,
  province text not null,
  city text not null,
  address text not null,
  postal_code text not null default '',
  fulfillment text not null default 'delivery',
  payment_method text not null default 'cod',
  status text not null default 'placed',
  price_pending boolean not null default true,
  subtotal_toman int,
  note text not null default '',
  created_at timestamptz not null default now(),
  constraint orders_fulfillment check (fulfillment in ('delivery', 'pickup')),
  constraint orders_payment check (payment_method = 'cod'),
  constraint orders_status check (status in ('placed', 'confirmed', 'cancelled'))
);

create index orders_phone_idx on orders (phone);
create index orders_created_idx on orders (created_at desc);

create table order_items (
  id serial primary key,
  order_id int not null references orders (id) on delete cascade,
  variant_id int,
  product_slug text not null,
  name_fa text not null,
  size_label text not null,
  color_fa text not null default '',
  length_label text not null default '',
  qty int not null check (qty > 0 and qty <= 4),
  unit_price_toman int
);

create table staff_roles (
  user_id text primary key,
  role text not null
);

create table audit_logs (
  id serial primary key,
  actor_id text not null,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

create table shop_settings (
  key text primary key,
  value text not null
);

insert into shop_settings (key, value) values
  ('ga_measurement_id', ''),
  ('shipping_note_fa', 'هزینه ارسال در سایت اعلام نشده است و هنگام هماهنگی سفارش مشخص می‌شود.');

insert into categories (slug, name_fa, name_en, blurb_fa, coming_soon, sort) values
  ('jeans', 'شلوار جین', 'Jeans', 'دنیم ترک، از بالنی تا واید لگ.', false, 1),
  ('fabric', 'شلوار پارچه‌ای', 'Fabric trousers', 'بگ پارچه‌ای، ساترون و دو کمر.', false, 2),
  ('jogger', 'شلوار جاگر', 'Joggers', 'به‌زودی روی سایت. مدل‌ها را در اینستاگرام ببینید.', true, 3),
  ('short-jeans', 'شلوار جین کوتاه', 'Short jeans', 'به‌زودی روی سایت. مدل‌ها را در اینستاگرام ببینید.', true, 4),
  ('risheh', 'شلوار جین ریزشی', 'Gathered jeans', 'به‌زودی روی سایت. مدل‌ها را در اینستاگرام ببینید.', true, 5);

insert into products (
  slug, sku, name_fa, name_en, description_fa, category_id, fabric_fa, fit_fa,
  length_note_fa, color_mode, color_count, price_toman, is_new, available, image, sort
)
select
  v.slug, v.sku, v.name_fa, v.name_en, v.description_fa, c.id, v.fabric_fa, v.fit_fa,
  v.length_note_fa, v.color_mode, v.color_count, null, v.is_new, true, v.image, v.sort
from (values
  ('cropped-bag', 'GL-CROP', 'شلوار جین کراپ بگ', 'Cropped Bag Jeans',
   'از کالکشن جدید؛ بگ قد کوتاه با دمپای بالای مچ که با کتانی و کفش تخت می‌نشیند.',
   'jeans', 'دنیم ترک', 'کراپ بگ', '۸۸ تا ۹۰ سانتی‌متر', 'note', null::int, true, '/media/catalog/cropped-bag.jpg', 1),
  ('full-bag', 'GL-FULL', 'شلوار جین فول بگ', 'Full Bag Jeans',
   'از کالکشن جدید؛ فرم گشاد و آزاد از کمر تا دمپا.',
   'jeans', 'دنیم ترک', 'فول بگ', '', 'note', null::int, true, '/media/catalog/full-bag.jpg', 2),
  ('balloon-jeans', 'GL-BAL', 'شلوار بالنی جین', 'Balloon Jeans',
   'فرم بالنی با ران و زانوی آزاد و دمپای جمع‌تر؛ در دو قد ۸۸ و ۹۹ سانتی‌متر و ۱۷ رنگ.',
   'jeans', 'دنیم ترک', 'بالنی', '۸۸ و ۹۹ سانتی‌متر', 'note', 17, false, '/media/catalog/balloon.jpg', 3),
  ('wide-leg', 'GL-WIDE', 'شلوار جین واید لگ', 'Wide-Leg Jeans',
   'واید لگ بلند با قد ۱۱۵ سانتی‌متر که پا را کشیده نشان می‌دهد؛ در ۳۰ رنگ.',
   'jeans', 'دنیم ترک', 'واید لگ', '۱۱۵ سانتی‌متر', 'note', 30, false, '/media/catalog/wide-leg.jpg', 4),
  ('wide-leg-2', 'GL-WIDE2', 'شلوار جین واید لگ (مدل دوم)', 'Wide-Leg Jeans — Model 2',
   'مدل دوم واید لگ با قد ۱۱۵ سانتی‌متر. برای دیدن رنگ‌ها در اینستاگرام پیام بدهید یا تماس بگیرید.',
   'jeans', 'دنیم ترک', 'واید لگ', '۱۱۵ سانتی‌متر', 'note', null::int, false, '', 5),
  ('bag-satron', 'GL-SAT', 'شلوار بگ پارچه‌ای ساترون', 'Satron Bag Trousers',
   'شلوار بگ پارچه‌ای از جنس ساترون؛ خوش‌افت، رسمی و راحت برای هر روز.',
   'fabric', 'ساترون', 'بگ', '', 'choice', null::int, false, '/media/catalog/bag-satron.jpg', 6),
  ('bag-two-waist', 'GL-DBL', 'شلوار بگ پارچه‌ای دو کمر', 'Double-Waist Bag Trousers',
   'بگ پارچه‌ای با کمر دوبل که فرم کمر را مرتب‌تر نشان می‌دهد؛ در سه رنگ مشکی، ذغالی و طوسی.',
   'fabric', '', 'بگ دو کمر', '', 'choice', null::int, false, '/media/catalog/bag-two-waist.jpg', 7)
) as v(
  slug, sku, name_fa, name_en, description_fa, category_slug, fabric_fa, fit_fa,
  length_note_fa, color_mode, color_count, is_new, image, sort
)
join categories c on c.slug = v.category_slug;

insert into product_variants (product_id, size_label, color_fa, length_label, sku)
select p.id, s.size, '', '', p.sku || '-' || s.size
from products p
cross join (values ('38'), ('40'), ('42'), ('44'), ('46')) as s(size)
where p.slug in ('cropped-bag', 'full-bag', 'wide-leg', 'wide-leg-2');

insert into product_variants (product_id, size_label, color_fa, length_label, sku)
select p.id, s.size, '', l.len, p.sku || '-' || s.size || '-' || l.len
from products p
cross join (values ('36'), ('38'), ('40'), ('42'), ('44'), ('46')) as s(size)
cross join (values ('88'), ('99')) as l(len)
where p.slug = 'balloon-jeans';

insert into product_variants (product_id, size_label, color_fa, length_label, sku)
select p.id, s.size, c.color, '', p.sku || '-' || s.size || '-' || c.code
from products p
cross join (values ('38'), ('40'), ('42'), ('44'), ('46')) as s(size)
cross join (values ('مشکی', 'BK'), ('ذغالی', 'CH'), ('طوسی', 'GY')) as c(color, code)
where p.slug in ('bag-satron', 'bag-two-waist');
