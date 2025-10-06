const STORAGE_KEY = "casalup_financas_v1";
let expenses = loadState() || [];

function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }
function loadState(){ const raw=localStorage.getItem(STORAGE_KEY); return raw?JSON.parse(raw):[]; }

const form = document.getElementById("expense-form");
form.addEventListener("submit", e=>{
    e.preventDefault();
    const name=form.name.value.trim();
    const value=parseFloat(form.value.value);
    const due=form.due.value;
    const responsible=form.responsible.value;
    const installments=parseInt(form.installments.value)||1;

    const expense={ id: Date.now(), name, value, due, responsible, installments, paidMonths:[] };
    expenses.push(expense);
    saveState();
    renderExpenses();
    form.reset();
});

function renderExpenses(){
    const tbody=document.getElementById("expense-list");
    tbody.innerHTML="";
    expenses.forEach(exp=>{
        const tr=document.createElement("tr");

        const nameTd=document.createElement("td"); nameTd.textContent=exp.name;
        const valueTd=document.createElement("td"); valueTd.textContent="R$ "+exp.value.toFixed(2);
        const respTd=document.createElement("td"); respTd.textContent=exp.responsible==="partner1"?"💙 Parceiro":"💖 Parceira";

        tr.appendChild(nameTd); tr.appendChild(valueTd); tr.appendChild(respTd);

        for(let m=1;m<=12;m++){
            const td=document.createElement("td");
            const checkbox=document.createElement("input");
            checkbox.type="checkbox";
            checkbox.checked=exp.paidMonths.includes(m);
            checkbox.addEventListener("change",()=>{
                if(checkbox.checked) exp.paidMonths.push(m);
                else exp.paidMonths=exp.paidMonths.filter(x=>x!==m);
                saveState(); renderExpenses();
            });
            td.appendChild(checkbox);
            if(checkbox.checked) td.classList.add("paid");
            tr.appendChild(td);
        }

        const actionTd=document.createElement("td");
        const editBtn=document.createElement("button"); editBtn.textContent="✏️"; editBtn.className="edit-btn";
        editBtn.addEventListener("click",()=>editExpense(exp.id));
        const delBtn=document.createElement("button"); delBtn.textContent="🗑"; delBtn.className="delete-btn";
        delBtn.addEventListener("click",()=>{
            if(confirm("Deseja excluir essa despesa?")){
                expenses=expenses.filter(x=>x.id!==exp.id);
                saveState();
                renderExpenses();
            }
        });
        actionTd.appendChild(editBtn); actionTd.appendChild(delBtn);
        tr.appendChild(actionTd);

        tbody.appendChild(tr);
    });
}

function editExpense(id){
    const exp=expenses.find(x=>x.id===id);
    if(!exp) return;
    const novoNome=prompt("Editar nome da despesa", exp.name);
    if(novoNome!==null && novoNome.trim()!=="") exp.name=novoNome.trim();
    const novoValor=prompt("Editar valor da despesa", exp.value);
    if(novoValor!==null && !isNaN(parseFloat(novoValor))) exp.value=parseFloat(novoValor);
    saveState(); renderExpenses();
}

renderExpenses();
