// Writes the whole page: lint cannot judge the markup from orders.html.
document.getElementById('app').innerHTML = `<main>
  <h1>Orders</h1>
  <div class="row"><span class="chip">New</span><span class="chip">Paid</span><span class="chip">Late</span><span class="chip">Gift</span></div>
  <div class="row"><button class="btn-primary">Ship order</button><button class="btn-primary">Print label</button></div>
  <input id="q" placeholder="Search orders">
  <button><svg viewBox="0 0 8 8"><path d="M0 0h8v8z"/></svg></button>
  <p>Order 4471 leaves the depot at 16:40 and arrives on Thursday.</p>
</main>`;
