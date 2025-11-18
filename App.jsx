import React, {useState, useEffect} from 'react';

const STORAGE_KEY = 'subsentry_demo_subs';

function useLocalSubs(){
  const [subs, setSubs] = useState(()=>{ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY))||[] }catch(e){return[] }});
  useEffect(()=> localStorage.setItem(STORAGE_KEY, JSON.stringify(subs)),[subs]);
  return [subs, setSubs];
}

function AddForm({onAdd}){
  const [name,setName]=useState('');
  const [amount,setAmount]=useState('');
  const [date,setDate]=useState('');
  const [cadence,setCadence]=useState('monthly');
  function submit(e){ e.preventDefault(); if(!name||!amount||!date) return; onAdd({id:Date.now(),name, amount:parseFloat(amount), cadence, nextRenewal:date, remindDays:7}); setName(''); setAmount(''); setDate('');}
  return (
    <form onSubmit={submit} className="form">
      <input placeholder='Service name' value={name} onChange={e=>setName(e.target.value)} required />
      <input placeholder='Amount' value={amount} onChange={e=>setAmount(e.target.value)} required />
      <input type='date' value={date} onChange={e=>setDate(e.target.value)} required />
      <select value={cadence} onChange={e=>setCadence(e.target.value)}>
        <option value='monthly'>Monthly</option>
        <option value='annual'>Annual</option>
      </select>
      <button type="submit">Add subscription</button>
    </form>
  )
}

export default function App(){
  const [subs, setSubs] = useLocalSubs();
  function add(sub){ setSubs(prev=>[...prev, sub]); }
  function remove(id){ setSubs(prev=>prev.filter(s=>s.id!==id)); }
  const totalMonthly = subs.reduce((acc,s)=> acc + (s.cadence==='monthly' ? s.amount : s.amount/12),0);
  const upcoming = subs.slice().sort((a,b)=> new Date(a.nextRenewal)-new Date(b.nextRenewal));
  return (
    <div className="container">
      <header>
        <h1>SubSentry — Demo</h1>
        <p className="muted">Simple, Reliable, Supportive</p>
      </header>
      <main>
        <section className="card">
          <h3>Totals</h3>
          <div className="big">₹{totalMonthly.toFixed(2)}</div>
          <p className="muted">Estimated monthly spend</p>
        </section>
        <section className="card">
          <h3>Add subscription</h3>
          <AddForm onAdd={add} />
        </section>
        <section className="card wide">
          <h3>Upcoming renewals</h3>
          <ul className="list">
            {upcoming.map(s=>(
              <li key={s.id} className="list-item">
                <div>
                  <strong>{s.name}</strong> — {s.cadence} — ₹{s.amount} — {s.nextRenewal}
                </div>
                <div>
                  <button onClick={()=>remove(s.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="footer">
        <small>Local demo — data saved in browser localStorage</small>
      </footer>
    </div>
  )
}
