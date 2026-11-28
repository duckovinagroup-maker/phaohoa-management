-- Bảng người dùng (roles: admin, warehouse, sales)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'warehouse', 'sales')),
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng danh mục sản phẩm
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng sản phẩm
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  unit TEXT NOT NULL DEFAULT 'cái',
  cost_price DECIMAL(12,0) NOT NULL DEFAULT 0,
  sell_price DECIMAL(12,0) NOT NULL DEFAULT 0,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER NOT NULL DEFAULT 5,
  image_url TEXT,
  description TEXT,
  specs TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng nhà cung cấp
CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng đơn hàng
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'processing', 'completed', 'cancelled')),
  payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash', 'transfer')),
  total_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
  discount DECIMAL(12,0) DEFAULT 0,
  final_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
  note TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng chi tiết đơn hàng
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(12,0) NOT NULL,
  total_price DECIMAL(12,0) NOT NULL
);

-- Bảng nhập kho
CREATE TABLE IF NOT EXISTS stock_in (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  cost_price DECIMAL(12,0) NOT NULL,
  supplier_id INTEGER REFERENCES suppliers(id),
  note TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Danh mục mẫu
INSERT INTO categories (name) VALUES
  ('Pháo hoa dàn'),
  ('Pháo hoa phun viên'),
  ('Pháo hoa phun hoa'),
  ('Pháo hoa nhiều tầng')
ON CONFLICT DO NOTHING;

-- Nhà cung cấp mẫu
INSERT INTO suppliers (name, phone) VALUES
  ('Z121 Bộ Quốc Phòng', '0967836094')
ON CONFLICT DO NOTHING;

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_in ENABLE ROW LEVEL SECURITY;

-- Policies: cho phép user đã đăng nhập đọc/ghi
CREATE POLICY "Allow authenticated" ON profiles FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated" ON products FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated" ON orders FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated" ON order_items FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated" ON categories FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated" ON suppliers FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated" ON stock_in FOR ALL TO authenticated USING (true);

-- Tự động tạo profile khi user đăng ký
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', 'Người dùng'), COALESCE(NEW.raw_user_meta_data->>'role', 'sales'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
