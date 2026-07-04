// Вспомогательный каталог товаров для Node.js Serverless Functions
const ELECTRONICS_CATEGORIES = ["Smartphones", "Laptops", "TVs", "Audio", "Smart Home"];

const BRANDS = {
  "Smartphones": ["Apple iPhone 15 Pro Max", "Samsung Galaxy S24 Ultra", "Xiaomi 14 Ultra", "Google Pixel 8 Pro", "OnePlus 12", "Nothing Phone (2)", "Sony Xperia 1 VI", "Realme GT 6", "POCO F6 Pro", "Huawei Pura 70"],
  "Laptops": ["ASUS ROG Zephyrus G14", "Apple MacBook Pro 16 M3", "Lenovo ThinkPad X1 Carbon", "Dell XPS 15", "HP Spectre x360", "ASUS TUF Gaming A15", "Acer Predator Helios 300", "Huawei MateBook X Pro", "MSI Raider GE78", "Lenovo Legion Pro 5"],
  "TVs": ["LG OLED C4 65\"", "Samsung QLED QN90D 55\"", "Sony Bravia XR OLED 65\"", "Xiaomi Mi TV A Pro 55\"", "TCL Mini-LED C845 65\"", "Hisense ULED U8K 55\"", "Philips Ambilight 65\"", "LG QNED 55\"", "Samsung Crystal UHD 65\"", "Sony LED KD-55\""],
  "Audio": ["Sony WH-1000XM5 ANC", "Apple AirPods Pro 2", "JBL Flip 6 Wireless", "Bose QuietComfort Ultra", "Sennheiser Momentum 4", "Marshall Acton III Bluetooth", "Samsung Galaxy Buds3 Pro", "Beats Studio Pro", "Audio-Technica ATH-M50x", "Sony WF-1000XM5 Buds"],
  "Smart Home": ["Apple Watch Ultra 2", "Xiaomi Robot Vacuum S10", "Dyson V15 Detect Vacuum", "Samsung Smart Hub Refrigerator", "Philips Hue Smart Lights Starter Kit", "Amazon Echo Show 10", "Yandex Station Max with Alice", "Xiaomi Smart Band 8 Active", "GoPro HERO12 Black Action Cam", "DJI Mini 4 Pro Drone Fly More"]
};

const ELECTRONICS_IMAGES = {
  "Smartphones": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop",
  "Laptops": "https://images.unsplash.com/photo-1496181130204-755241524eab?q=80&w=600&auto=format&fit=crop",
  "TVs": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?q=80&w=600&auto=format&fit=crop",
  "Audio": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop",
  "Smart Home": "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?q=80&w=600&auto=format&fit=crop"
};

const ELECTRONICS_DESCRIPTIONS = {
  "Smartphones": "Флагманский смартфон с великолепным экраном, мощным процессором последнего поколения, продвинутой системой камер и долгим временем автономной работы.",
  "Laptops": "Высокопроизводительный ноутбук для работы, программирования и современных игр. Оснащен ярким дисплеем с высокой герцовкой и быстрой оперативной памятью.",
  "TVs": "Современный 4K телевизор с поддержкой HDR, сочными цветами, глубоким черным цветом и умным Smart TV на базе современной операционной системы.",
  "Audio": "Премиальное качество звука, система активного шумоподавления (ANC) высокого уровня, эргономичный дизайн и превосходная автономность.",
  "Smart Home": "Умный девайс для дома и повседневной жизни. Позволяет автоматизировать рутинные дела, контролировать здоровье или снимать яркие моменты жизни."
};

const ELECTRONICS_SPECS = {
  "Smartphones": { format: "OS: iOS / Android", size: "RAM: 8/12/16 GB" },
  "Laptops": { format: "CPU: Intel / AMD / M3", size: "SSD: 512GB / 1TB" },
  "TVs": { format: "Resolution: 4K UHD", size: "Screen: 55\" / 65\"" },
  "Audio": { format: "Type: Wireless / Bluetooth", size: "Battery: up to 30h" },
  "Smart Home": { format: "Type: Smart IoT Device", size: "Connection: Wi-Fi" }
};

function generate50Electronics() {
  const list = [];
  for (let i = 1; i <= 50; i++) {
    const category = ELECTRONICS_CATEGORIES[i % ELECTRONICS_CATEGORIES.length];
    const brandList = BRANDS[category];
    const brandName = brandList[Math.floor(i / ELECTRONICS_CATEGORIES.length) % brandList.length];
    const title = brandName;
    
    let price = 0;
    if (category === "Smartphones") price = 300 + (i * 25) % 900;
    else if (category === "Laptops") price = 600 + (i * 45) % 1500;
    else if (category === "TVs") price = 400 + (i * 35) % 1200;
    else if (category === "Audio") price = 50 + (i * 15) % 400;
    else if (category === "Smart Home") price = 100 + (i * 20) % 800;
    
    const rating = Number((4.1 + ((i * 3) % 10) / 10).toFixed(1));
    const reviews = 5 + (i * 7) % 120;
    const author = brandName.split(" ")[0];
    
    list.push({
      id: `prod-elec-${i}`,
      title: title,
      category: category,
      price: price,
      rating: rating,
      reviews: reviews,
      author: author,
      authorEmail: "creator@cybernet.net",
      format: ELECTRONICS_SPECS[category].format,
      size: ELECTRONICS_SPECS[category].size,
      image: ELECTRONICS_IMAGES[category],
      description: ELECTRONICS_DESCRIPTIONS[category] + " Идеально подходит для личного использования и работы. Официальная гарантия."
    });
  }
  return list;
}

const mockProducts = generate50Electronics();

module.exports = { mockProducts };
