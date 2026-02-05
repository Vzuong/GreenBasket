USE greenbasket;

INSERT INTO farms (id, name, location, certifications, story) VALUES
('farm-dalat','Trang trại Dalat Organics','Đà Lạt', JSON_ARRAY('VietGAP','Hữu cơ nội bộ'),
 'Trồng rau theo mùa vụ, thu hoạch trong ngày và đóng gói lạnh.'),
('farm-cu-chi','Nông trại GreenFarm Củ Chi','TP.HCM', JSON_ARRAY('Organic','Truy xuất QR'),
 'Canh tác hữu cơ, tập trung rau ăn lá và rau gia vị.');

INSERT INTO products (id, name, price, category, brand, farm_id, season, expiry_days, stock, is_subscription, image_text) VALUES
('khoai-mo-300','Khoai mỡ hữu cơ 300gr',27000,'rau-an-cu','FreshHub','farm-dalat', JSON_ARRAY('10','11','12','1','2','3'),7,24,0,'KHOAI MỠ'),
('cai-kale-300','Cải kale hữu cơ 300gr',36000,'rau-an-la','EcoLeaf','farm-dalat', JSON_ARRAY('11','12','1','2','3','4'),4,18,0,'KALE'),
('cai-bo-xoi-300','Cải bó xôi hữu cơ 300gr',36000,'rau-an-la','EcoLeaf','farm-cu-chi', JSON_ARRAY('1','2','3','4','5'),3,10,0,'BÓ XÔI'),
('combo-tuan-canbang','COMBO tuần: Cân bằng 7 món',279000,'combo','GreenBasket','farm-dalat', JSON_ARRAY('1','2','3','4','5','6','7','8','9','10','11','12'),5,50,1,'COMBO TUẦN');
