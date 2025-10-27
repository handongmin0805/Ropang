// 로팡 서버 (Render용)
const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = process.env.PORT || 3000; // ✅ Render 환경 대응

// 메모리 DB
let products = [
  { name: "초콜릿맛 도넛", shipping: "로팡프레쉬", eta: "1시간", price: 2 },
  { name: "모토바이클(중고)", shipping: "F1배송", eta: "1시간", price: 300 },
  { name: "바이시클", shipping: "F1배송", eta: "1시간", price: 75 }
];
let orders = [];

// 미들웨어
app.use(bodyParser.json());
app.use(express.static('public'));
app.use('/admin', express.static('admin'));

// 상품 API
app.get('/api/products', (req, res) => res.json(products));

app.post('/api/admin/products', (req, res) => {
  const { name, shipping, eta, price } = req.body;
  const newProduct = { name, shipping, eta, price };
  products.push(newProduct);
  res.json(newProduct);
});

app.delete('/api/admin/products/:index', (req, res) => {
  const idx = parseInt(req.params.index);
  if (idx < 0 || idx >= products.length)
    return res.status(400).json({ error: '없는 상품' });
  const removed = products.splice(idx, 1);
  res.json(removed[0]);
});

// 주문 API
app.post('/api/orders', (req, res) => {
  const { customer, address, productIndex, quantity } = req.body;
  const product = products[productIndex];
  if (!product) return res.status(400).json({ error: '상품이 없습니다' });

  const order = {
    id: orders.length + 1,
    customer,
    address,
    product: product.name,
    quantity,
    shipping: product.shipping,
    status: '접수 완료',
    total: product.price * quantity
  };

  orders.push(order);
  res.json(order);
});

app.get('/api/orders', (req, res) => res.json(orders));

// 주문 상태 변경
app.put('/api/admin/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  const order = orders.find(o => o.id === id);
  if (!order) return res.status(400).json({ error: '주문 없음' });
  order.status = status;
  res.json(order);
});

// 서버 시작
app.listen(PORT, () => console.log(`🚀 서버 실행됨: 포트 ${PORT}`));
