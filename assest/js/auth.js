import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";

import {
    getFirestore,
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

// ✅ sửa tên file config
import { app } from "./firebase_conflig.js";

const db = getFirestore(app);
const auth = getAuth(app);

// ✅ Lấy user hiện tại
export function getCurrentUser() {
    return auth.currentUser;
}



// ✅ Render giỏ hàng
export async function renderCart(items) {
    const container = document.getElementById("cart");
    const totalEl = document.getElementById("total");

    // ✅ tránh lỗi nếu chưa có HTML
    if (!container || !totalEl) return;

    let total = 0;

    container.innerHTML = 
        <div class="cart-header">
            <span>Product</span>
            <span>Price</span>
            <span>Quantity</span>
            <span>Remove</span>
        </div>
    ;

    for (const item of items) {
        const productRef = doc(db, "food", item.productId);
        const productSnap = await getDoc(productRef);

        if (!productSnap.exists()) continue;

        const p = productSnap.data();

        total += p.price * item.quantity;

        const div = document.createElement("div");
        div.className = "cart-row";

        div.innerHTML = `
            <span>${p.name}</span>
            <span>${p.price}</span>
            <span>${item.quantity}</span>
            <span>❌</span>
        `;

        container.appendChild(div);
    }

    totalEl.innerText = total;
}

// ✅ Thêm vào giỏ hàng
export async function addToCart(productId) {
    const user = getCurrentUser();

    console.log(user);

    // 1. Kiểm tra đăng nhập
    if (!user) {
        alert("Phải đăng nhập!");
        window.location.href = "login.html";
        return;
    }

    const uid = user.uid;
    const cartRef = doc(db, "carts", uid);

    try {
        const docSnap = await getDoc(cartRef);

        // 2. Nếu CHƯA có giỏ hàng → tạo mới
        if (!docSnap.exists()) {
            const newCart = {
                items: [
                    {
                        productId: productId,
                        quantity: 1
                    }
                ]
            };

            await setDoc(cartRef, newCart);

            // ✅ thêm dòng này để render ngay
            await loadCart(uid);

            alert("Đã tạo giỏ hàng và thêm sản phẩm!");
            return;
        }

        // 3. Nếu ĐÃ có giỏ hàng
        let items = docSnap.data().items || [];

        // 4. Kiểm tra sản phẩm đã có chưa
        const index = items.findIndex(
            (item) => item.productId === productId
        );

        if (index !== -1) {
            // 👉 Đã có → tăng số lượng
            items[index].quantity += 1;
        } else {
            // 👉 Chưa có → thêm mới
            items.push({
                productId: productId,
                quantity: 1
            });
        }

        // 5. Cập nhật Firestore
        await setDoc(cartRef, { items });

        loadCart(uid);
        alert("Đã cập nhật giỏ hàng!");

    } catch (error) {
        console.error("Lỗi thêm giỏ hàng:", error);
        alert("Có lỗi xảy ra!");
    }
}