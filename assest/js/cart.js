export async function loadCart(uid) {
    try {
        const docRef = doc(db, "carts", uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const cart = docSnap.data();
            console.log("Cart:", cart);

            // ⚠️ tránh lỗi undefined
            const items = cart.items || [];

            renderCart(items);

        } else {
            console.log("Chưa có giỏ hàng");
            renderCart([]); // 👉 đảm bảo UI không bị trống lỗi
        }

    } catch (error) {
        console.error("Lỗi loadCart:", error);
    }
}
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";
import { db } from "./firebase_config.js";

export async function renderCart(items = []) {
    const container = document.getElementById("cart");
    const totalEl = document.getElementById("total");

    if (!container || !totalEl) {
        console.error("Thiếu #cart hoặc #total trong HTML");
        return;
    }

    // Header
    container.innerHTML = `
        <div class="cart-header">
            <span>Product</span>
            <span>Price</span>
            <span>Quantity</span>
            <span>Remove</span>
        </div>
    `;

    if (items.length === 0) {
        container.innerHTML += `<p>Giỏ hàng trống</p>`;
        totalEl.innerText = "0";
        return;
    }

    let total = 0;

    // ⚡ load tất cả product cùng lúc (nhanh hơn)
    const promises = items.map(item => {
        const ref = doc(db, "food", item.productId);
        return getDoc(ref);
    });

    const snapshots = await Promise.all(promises);

    snapshots.forEach((snap, index) => {
        if (!snap.exists()) return;

        const p = snap.data();
        const item = items[index];

        total += p.price * item.quantity;

        const div = document.createElement("div");
        div.className = "cart-row";

        div.innerHTML = `
            <span>${p.name}</span>
            <span>${p.price}</span>
            <span>${item.quantity}</span>
            <button onclick="removeItem('${item.productId}')">X</button>
        `;

        container.appendChild(div);
    });

    totalEl.innerText = total;
}