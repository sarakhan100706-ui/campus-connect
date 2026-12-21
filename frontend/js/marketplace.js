// ================= ADD ITEM =================

async function addMarketItem() {

    const name = document.getElementById("itemName").value.trim();
    const action = document.getElementById("itemAction").value;
    const price = document.getElementById("itemPrice").value;
    const condition = document.getElementById("itemCondition").value;

    if (!name || !action || !price || !condition) {

        alert("Please fill all fields.");
        return;

    }

    try {

        const response = await fetch("https://campusconnect-lo7s.onrender.com/add-item", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                name: name,
                action: action,
                price: price,
                condition: condition,
                posted_by: localStorage.getItem("username")

            })

        });

        const data = await response.text();

        alert(data);

        document.getElementById("itemName").value = "";
        document.getElementById("itemAction").value = "";
        document.getElementById("itemPrice").value = "";
        document.getElementById("itemCondition").value = "";

        loadItems();

    }

    catch(err){

        console.error(err);
        alert("Failed to upload item.");

    }

}



// ================= SEARCH =================

function searchItems(){

    loadItems();

}



// ================= LOAD ITEMS =================

async function loadItems(){

    try{

        const response = await fetch("https://campusconnect-lo7s.onrender.com/items");

        const items = await response.json();

        const container = document.getElementById("marketplaceResults");
        const emptyState = document.getElementById("emptyState");

        container.innerHTML = "";

        const keyword =
            document.getElementById("searchItem").value.toLowerCase();

        const type =
            document.getElementById("searchType").value;

        const filtered = items.filter(item => {

            const matchName =
                item.item_name.toLowerCase().includes(keyword);

            const matchType =
                type === "" ||
                item.action_type.includes(type);

            return matchName && matchType;
        });
        if(filtered.length === 0){
            emptyState.style.display = "flex";
            return;
        }
        emptyState.style.display = "none";
        filtered.forEach(item => {
            let buttons = "";
            if(item.action_type.includes("Buy")){

    buttons += `
    <button
        class="buy-btn"
        onclick="openModal(${item.id}, '${item.item_name}', 'Buy')">
        Buy
    </button>
    `;

}
            if(item.action_type.includes("Borrow")){

    buttons += `
    <button
        class="borrow-btn"
        onclick="openModal(${item.id}, '${item.item_name}', 'Borrow')">
        Borrow
    </button>
    `;

}
            container.innerHTML += `
            <div class="card">
                <div class="item-image">
                    📦
                </div>
                <div class="card-info">
                    <h4>${item.item_name}</h4>
                    <p>
                        Seller: ${item.posted_by || "Unknown"}
                    </p>
                    <p>
                        Condition: ${item.item_condition || "--"}
                    </p>
                </div>
                <div class="item-price">
                    ₹${item.price || "--"}
                </div>
                <div class="card-actions">
                    ${buttons}
                </div>
            </div>
            `;
        });
    }
    catch(err){
        console.error(err);
    }
}
// ================= MODAL =================
let selectedItem;
let selectedItemId;
let selectedAction;
function openModal(itemId, item, action){
    selectedItemId = itemId;
    selectedItem = item;
    selectedAction = action;
    document.getElementById("modalTitle").innerText =
        action + " Item";
    document.getElementById("modalText").innerText =
        `Do you want to ${action.toLowerCase()} "${item}"?`;
    document.getElementById("marketModal").style.display = "flex";
}
function closeModal(){
    document.getElementById("marketModal").style.display = "none";
}
async function confirmAction() {

    const response = await fetch("https://campusconnect-lo7s.onrender.com/marketplace-request", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            itemId: selectedItemId,
            buyerName: localStorage.getItem("username"),
            action: selectedAction

        })

    });

    const data = await response.text();

    alert(data);

    closeModal();

}
// ================= PAGE LOAD =================
window.onload = () => {
    loadItems();
    const role = localStorage.getItem("role");
    if(role === "Senior"){
        document.getElementById("seniorMarketplaceUpload").style.display = "block";
    }
};
