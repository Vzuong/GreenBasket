USE greenbasket;

DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS farms;

CREATE TABLE farms (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  certifications JSON NOT NULL,
  story TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price INT NOT NULL,
  category VARCHAR(64) NOT NULL,
  brand VARCHAR(64) NOT NULL,
  farm_id VARCHAR(64) NOT NULL,
  season JSON NOT NULL,         -- ["1","2"...]
  expiry_days INT NOT NULL,
  stock INT NOT NULL,
  is_subscription TINYINT(1) NOT NULL DEFAULT 0,
  image_text VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_farm FOREIGN KEY (farm_id) REFERENCES farms(id)
) ENGINE=InnoDB;

CREATE TABLE subscriptions (
  id VARCHAR(64) PRIMARY KEY,
  combo_id VARCHAR(64) NOT NULL,
  start_date DATE NOT NULL,
  dows JSON NOT NULL,           -- [1,4] (Mon/Thu)
  note VARCHAR(255) NULL,
  status ENUM('active','paused','canceled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sub_combo FOREIGN KEY (combo_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_brand ON products(brand);
CREATE INDEX idx_products_sub ON products(is_subscription);
