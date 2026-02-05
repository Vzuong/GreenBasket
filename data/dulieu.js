// Dữ liệu demo (em có thể đổi ảnh sau). Mình dùng "imageText" để khỏi cần tải ảnh.
window.GB_SEED = {
    categories: [
      { id: "rau-huu-co", name: "Rau, củ, quả hữu cơ", children: [
        { id: "rau-an-la", name: "Rau ăn lá" },
        { id: "rau-an-cu", name: "Rau ăn củ" },
        { id: "rau-an-qua", name: "Rau ăn quả" },
        { id: "rau-gia-vi", name: "Rau gia vị" },
        { id: "nam", name: "Nấm" },
        { id: "combo", name: "COMBO tuần" }
      ]},
      { id: "trai-cay", name: "Trái cây", children: [
        { id: "trong-nuoc", name: "Trong nước" },
        { id: "nhap-khau", name: "Nhập khẩu" }
      ]}
    ],
    brands: ["GreenFarm", "EcoLeaf", "FreshHub", "Dalat Organics"],
    farms: [
      {
        id:"farm-dalat",
        name:"Trang trại Dalat Organics",
        location:"Đà Lạt",
        certifications:["VietGAP", "Hữu cơ nội bộ"],
        story:"Trồng rau theo mùa vụ, thu hoạch trong ngày và đóng gói lạnh."
      },
      {
        id:"farm-cu-chi",
        name:"Nông trại GreenFarm Củ Chi",
        location:"TP.HCM",
        certifications:["Organic", "Truy xuất QR"],
        story:"Canh tác hữu cơ, tập trung rau ăn lá và rau gia vị."
      }
    ],
    // ngành hàng nông sản: mùa vụ + hạn dùng + tồn kho tươi + combo tuần
    products: [
      {
        id:"khoai-mo-300",
        name:"Khoai mỡ hữu cơ 300gr",
        price:27000,
        category:"rau-an-cu",
        brand:"FreshHub",
        farmId:"farm-dalat",
        season:["10","11","12","1","2","3"],
        expiryDays:7,
        stock:24,
        imageText:"KHOAI MỠ",
        image:"https://product.hstatic.net/200000423303/product/khoai-mo-huu-co_c6a8e5c19f21499e99cdd0dde4a013f3_1024x1024.jpg"
      },
      {
        id:"cai-kale-300",
        name:"Cải kale hữu cơ 300gr",
        price:36000,
        category:"rau-an-la",
        brand:"EcoLeaf",
        farmId:"farm-dalat",
        season:["11","12","1","2","3","4"],
        expiryDays:4,
        stock:18,
        imageText:"KALE",
        image:"https://product.hstatic.net/200000423303/product/cai-kale-huu-co_ae3cdc590cc4408baef391f07d422596.jpg"
      },
      {
        id:"cai-bo-xoi-300",
        name:"Cải bó xôi hữu cơ 300gr",
        price:36000,
        category:"rau-an-la",
        brand:"EcoLeaf",
        farmId:"farm-cu-chi",
        season:["1","2","3","4","5"],
        expiryDays:3,
        stock:10,
        imageText:"BÓ XÔI",
        image:"https://product.hstatic.net/200000423303/product/cai-bo-xoi-huu-co_dcef0c0e1fc1491599583cc06a19b830.jpg"
      },
      {
        id:"combo-tuan-canbang",
        name:"COMBO tuần: Cân bằng 7 món",
        price:279000,
        category:"combo",
        brand:"GreenBasket",
        farmId:"farm-dalat",
        season:["1","2","3","4","5","6","7","8","9","10","11","12"],
        expiryDays:5,
        stock:50,
        isSubscription:true,
        imageText:"COMBO TUẦN",
        image:"https://bachhoasongxanh.com/wp-content/uploads/2020/10/213842884_4246112935427942_7098949994925556110_n-700x933.jpg"
      }
    ]
    
  };
  