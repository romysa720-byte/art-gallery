const ADMIN_PASSWORD = 'admin123'
const PAINTINGS_KEY = 'paintings_data_v1'

function getPaintings(){
  const raw = localStorage.getItem(PAINTINGS_KEY)
  return raw ? JSON.parse(raw) : []
}

function savePaintings(list){localStorage.setItem(PAINTINGS_KEY,JSON.stringify(list))}

function renderAdminList(){
  const list = getPaintings()
  const container = document.getElementById('paintList')
  container.innerHTML = ''
  if(list.length===0) container.textContent = 'No paintings yet.'
  list.forEach(p=>{
    const el = document.createElement('div')
    el.className = 'card'
    el.style.marginBottom = '10px'
    el.innerHTML = `<div style="display:flex;gap:12px;align-items:center;padding:12px">
      <img src="${p.img}" style="width:120px;height:80px;object-fit:cover;border-radius:6px"/>
      <div style="flex:1">
        <strong>${p.title}</strong>
        <div>Price: PKR <input data-id="${p.id}" class="price-input" type="number" value="${p.price}" style="width:120px"/></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn save-btn" data-id="${p.id}">Save</button>
        <button class="btn outline del-btn" data-id="${p.id}">Delete</button>
      </div>
    </div>`
    container.appendChild(el)
  })

  // hook actions
  container.querySelectorAll('.del-btn').forEach(b=>b.addEventListener('click',e=>{
    const id = Number(e.target.dataset.id)
    if(!confirm('Delete this painting?')) return
    const list = getPaintings().filter(p=>p.id!==id)
    savePaintings(list)
    renderAdminList()
    alert('Deleted')
  }))

  container.querySelectorAll('.save-btn').forEach(b=>b.addEventListener('click',e=>{
    const id = Number(e.target.dataset.id)
    const input = container.querySelector(`input.price-input[data-id='${id}']`)
    const val = Number(input.value)
    if(Number.isNaN(val) || val<0) return alert('Enter valid price')
    const list = getPaintings().map(p=> p.id===id ? {...p,price:val} : p)
    savePaintings(list)
    alert('Saved price')
    window.opener?.location && window.opener.location.reload()
  }))
}

function handleAdd(e){
  e.preventDefault()
  const title = document.getElementById('pTitle').value.trim()
  const img = document.getElementById('pImg').value.trim()
  const price = Number(document.getElementById('pPrice').value)
  if(!title||!img||Number.isNaN(price)) return alert('Fill fields')
  const list = getPaintings()
  const id = list.length? Math.max(...list.map(p=>p.id))+1 : 1
  list.push({id,title,price,img})
  savePaintings(list)
  document.getElementById('addPaintForm').reset()
  renderAdminList()
}

function initAdmin(){
  const loginBtn = document.getElementById('loginBtn')
  const pass = document.getElementById('adminPassword')
  const loginBox = document.getElementById('loginBox')
  const adminArea = document.getElementById('adminArea')
  const logoutBtn = document.getElementById('logoutBtn')

  loginBtn.addEventListener('click',()=>{
    if(pass.value===ADMIN_PASSWORD){
      loginBox.hidden = true
      adminArea.hidden = false
      renderAdminList()
    } else alert('Wrong password')
  })

  logoutBtn.addEventListener('click',()=>{
    adminArea.hidden = true
    loginBox.hidden = false
    document.getElementById('adminPassword').value = ''
  })

  document.getElementById('addPaintForm').addEventListener('submit',handleAdd)
}

document.addEventListener('DOMContentLoaded',initAdmin)
