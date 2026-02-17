// Painting website frontend logic — stores paintings in localStorage
const PAINTINGS_KEY = 'paintings_data_v1'
const ORDERS_KEY = 'painting_orders_v1'

function seedData(){
  const seed = [
    {id:1,title:'Sunset Over Sea',price:12000,img:'https://picsum.photos/seed/1/600/400'},
    {id:2,title:'Mountain Mist',price:15000,img:'https://picsum.photos/seed/2/600/400'},
    {id:3,title:'Abstract Blue',price:9000,img:'https://picsum.photos/seed/3/600/400'}
  ]
  localStorage.setItem(PAINTINGS_KEY,JSON.stringify(seed))
  return seed
}

function getPaintings(){
  const raw = localStorage.getItem(PAINTINGS_KEY)
  if(!raw) return seedData()
  try{return JSON.parse(raw)}catch(e){return seedData()}
}

function savePaintings(list){localStorage.setItem(PAINTINGS_KEY,JSON.stringify(list))}

function renderPaintings(){
  const container = document.getElementById('paintings')
  container.innerHTML=''
  const tpl = document.getElementById('paintingTpl')
  const list = getPaintings()
  list.forEach(p=>{
    const node = tpl.content.cloneNode(true)
    node.querySelector('.card-img').src = p.img
    node.querySelector('.card-img').alt = p.title
    node.querySelector('.card-title').textContent = p.title
    node.querySelector('.card-price').textContent = 'PKR ' + p.price.toLocaleString()
    const btn = node.querySelector('.order-btn')
    btn.addEventListener('click',()=>openOrder(p.id))
    container.appendChild(node)
  })
}

function openOrder(paintingId){
  document.getElementById('order-section').hidden = false
  document.getElementById('orderPaintingId').value = paintingId
  window.scrollTo({top:document.getElementById('order-section').offsetTop-20,behavior:'smooth'})
}

function closeOrder(){
  document.getElementById('order-section').hidden = true
  document.getElementById('orderForm').reset()
}

function initWhatsAppLink(){
  const phone = '923001234567' // shop WhatsApp number (country code without +)
  const link = document.getElementById('whatsappLink')
  const btn = document.getElementById('whatsappBtn')
  const msg = encodeURIComponent('Hello, I would like to inquire about paintings.')
  link.href = `https://wa.me/${phone}?text=${msg}`
  if(btn) btn.href = link.href
}

function handleOrderSubmit(e){
  e.preventDefault()
  const paintingId = Number(document.getElementById('orderPaintingId').value)
  const name = document.getElementById('customerName').value.trim()
  const phone = document.getElementById('customerPhone').value.trim()
  const method = document.getElementById('paymentMethod').value
  const notes = document.getElementById('orderNotes').value.trim()
  const paintings = getPaintings()
  const painting = paintings.find(p=>p.id===paintingId)
  if(!painting) return alert('Painting not found')

  // Save order locally
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]')
  const order = {id:Date.now(),paintingId,paintingTitle:painting.title,price:painting.price,name,phone,method,notes,created:new Date().toISOString()}
  orders.push(order)
  localStorage.setItem(ORDERS_KEY,JSON.stringify(orders))

  // Prepare payment instructions
  const jazz = 'JazzCash Number: 03001234567'
  const easy = 'EasyPaisa Number: 03007654321'
  const payInfo = method==='jazzcash' ? jazz : easy

  // Compose WhatsApp message
  const msg = `Order%20for%20${encodeURIComponent(painting.title)}%20(%20PKR%20${painting.price}%20)%0AName:%20${encodeURIComponent(name)}%0APhone:%20${encodeURIComponent(phone)}%0APayment:%20${method}%0A${encodeURIComponent(payInfo)}%0ANotes:%20${encodeURIComponent(notes)}`
  const shopPhone = '923001234567'
  const wa = `https://wa.me/${shopPhone}?text=${msg}`
  window.open(wa,'_blank')
  closeOrder()
  alert('Order saved locally and WhatsApp opened for payment/confirmation.')
}

function init(){
  renderPaintings()
  initWhatsAppLink()
  document.getElementById('orderForm').addEventListener('submit',handleOrderSubmit)
  document.getElementById('cancelOrder').addEventListener('click',closeOrder)
}

document.addEventListener('DOMContentLoaded',init)
