// Shopping Cart State
let cart = [];

// Base WhatsApp Number
const whatappNumber = '916360492584';

// Initialize Cart UI
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
});

// Function to add item to cart
function addToCart(productName, price, packSize) {
    // Check if item already exists
    const existingItem = cart.find(item => item.name === productName && item.packSize === packSize);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: price,
            packSize: packSize,
            quantity: 1
        });
    }

    updateCartUI();

    // Add a bump effect to the floating cart button to acknowledge the addition
    const cartBtn = document.querySelector('.floating-cart-btn');
    if (cartBtn) {
        cartBtn.classList.add('bump');
        setTimeout(() => {
            cartBtn.classList.remove('bump');
        }, 300);
    }
}

// Function to remove item completely
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// Function to update quantity
function updateQuantity(index, change) {
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            removeFromCart(index);
        } else {
            updateCartUI();
        }
    }
}

// Function to update the Cart UI (sidebar and float counter)
function updateCartUI() {
    // Wrap heavy DOM manipulation in requestAnimationFrame to instantly free up the main thread
    requestAnimationFrame(() => {
        const cartItemsContainer = document.getElementById('cart-items');
        const cartTotalElement = document.getElementById('cart-total-price');
        const cartCounters = document.querySelectorAll('.cart-counter');

        // Calculate totals
        let totalItems = 0;
        let totalPrice = 0;

        // Surgical DOM Update: Create, Update, or Remove nodes as needed without wiping everything
        const existingNodes = Array.from(cartItemsContainer.children);

        cart.forEach((item, index) => {
            totalItems += item.quantity;
            totalPrice += (item.price * item.quantity);

            // Do we already have a DOM node for this item index?
            if (index < existingNodes.length) {
                // Update existing node to avoid reflows
                const node = existingNodes[index];
                const qtySpan = node.querySelector('.qty');

                // Only update DOM if value actually changed
                if (qtySpan.textContent !== String(item.quantity)) {
                    qtySpan.textContent = item.quantity;
                }
            } else {
                // Create new node
                const itemElement = document.createElement('div');
                itemElement.className = 'cart-item';
                itemElement.innerHTML = `
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>₹${item.price} ${item.packSize ? `(${item.packSize})` : ''}</p>
                </div>
                <div class="cart-item-actions">
                    <button class="qty-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="qty">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${index})"><i class="fa-solid fa-trash"></i></button>
                </div>
                `;
                cartItemsContainer.appendChild(itemElement);
            }
        });

        // Remove any excess DOM nodes (if items were completely deleted from cart)
        while (cartItemsContainer.children.length > cart.length) {
            cartItemsContainer.removeChild(cartItemsContainer.lastChild);
        }

        // Regenerate onclick handlers just in case indices shifted due to a deletion
        Array.from(cartItemsContainer.children).forEach((node, index) => {
            const btns = node.querySelectorAll('button');
            btns[0].setAttribute('onclick', `updateQuantity(${index}, -1)`);
            btns[1].setAttribute('onclick', `updateQuantity(${index}, 1)`);
            btns[2].setAttribute('onclick', `removeFromCart(${index})`);
        });

        // Update counters (floating icon and sidebar header)
        cartCounters.forEach(counter => {
            if (counter.textContent !== String(totalItems)) {
                counter.textContent = totalItems;
            }
            if (totalItems > 0) {
                counter.style.display = 'inline-block';
            } else {
                counter.style.display = 'none';
            }
        });

        const newTotalString = `₹${totalPrice}`;
        if (cartTotalElement.textContent !== newTotalString) {
            cartTotalElement.textContent = newTotalString;
        }

        // Validate cart has items AND delivery area is not empty
        validateCheckoutBtn(totalItems);
    });
}

// Function to validate the checkout button without rebuilding the DOM
function validateCheckoutBtn(totalItemsOverride = null) {
    const emptyMessage = document.getElementById('cart-empty-message');
    const checkoutBtn = document.getElementById('cart-checkout-btn');
    const checkoutIgBtn = document.getElementById('cart-ig-btn');
    const deliveryAreaInput = document.getElementById('delivery-area');

    // Calculate total items if not passed
    let totalItems = totalItemsOverride;
    if (totalItems === null) {
        totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    const isCartValid = totalItems > 0;
    const isDeliveryAreaValid = deliveryAreaInput && deliveryAreaInput.value.trim().length > 0;

    if (!isCartValid) {
        emptyMessage.style.display = 'block';
    } else {
        emptyMessage.style.display = 'none';
    }

    if (isCartValid && isDeliveryAreaValid) {
        checkoutBtn.disabled = false;
        checkoutBtn.classList.remove('btn-disabled');
        if (checkoutIgBtn) {
            checkoutIgBtn.disabled = false;
            checkoutIgBtn.classList.remove('btn-disabled');
            checkoutIgBtn.style.opacity = "1";
        }
    } else {
        checkoutBtn.disabled = true;
        checkoutBtn.classList.add('btn-disabled');
        if (checkoutIgBtn) {
            checkoutIgBtn.disabled = true;
            checkoutIgBtn.classList.add('btn-disabled');
            checkoutIgBtn.style.opacity = "0.5";
        }
    }
}

// Function to open cart sidebar
function openCart() {
    document.getElementById('cart-sidebar').classList.add('open');
    document.getElementById('cart-overlay').classList.add('show');
}

// Function to close cart sidebar
function closeCart() {
    document.getElementById('cart-sidebar').classList.remove('open');
    document.getElementById('cart-overlay').classList.remove('show');
}

// Function to generate the order text
function generateOrderText() {
    const deliveryAreaInput = document.getElementById('delivery-area');
    const deliveryArea = deliveryAreaInput ? deliveryAreaInput.value.trim() : 'Not specified';

    if (cart.length === 0 || !deliveryAreaInput || deliveryArea.length === 0) return null;

    let message = "Hi! I would like to place an order from Bari Theke:\n\n";
    let totalPrice = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        message += `${index + 1}. *${item.name}* ${item.packSize ? `(${item.packSize})` : ''}\n`;
        message += `   Quantity: ${item.quantity} | Price: ₹${itemTotal}\n`;
    });

    message += `\n*Delivery Area:* ${deliveryArea}\n`;
    message += `*Total Order Value: ₹${totalPrice}*\n\nPlease let me know the payment details.`;

    return message;
}

// Function to checkout via WhatsApp
function checkout() {
    const message = generateOrderText();
    if (!message) return;
    const whatsappUrl = `https://wa.me/${whatappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Function to checkout via Instagram
function checkoutInstagram() {
    const message = generateOrderText();
    if (!message) return;

    // ig.me links often struggle with heavily formatted long text, but we try passing it as prefill anyway.
    // However, the best standard for IG web chat is ig.me/m/USERNAME
    navigator.clipboard.writeText(message).then(() => {
        alert("Your order details have been copied to your clipboard! Please paste them if they don't auto-fill in our Instagram chat.");
        const igUrl = `https://ig.me/m/bari_theke.official?text=${encodeURIComponent(message)}`;
        window.open(igUrl, '_blank');
    }).catch(err => {
        // Fallback if clipboard fails
        const igUrl = `https://ig.me/m/bari_theke.official?text=${encodeURIComponent(message)}`;
        window.open(igUrl, '_blank');
    });
}

// =========================================================================
// Custom Autocomplete for Delivery Area
// =========================================================================
const bangaloreAreas = [
    // Major Areas & Layouts
    "Marathahalli", "Whitefield", "Bellandur", "HSR Layout", "Koramangala",
    "Indiranagar", "BTM Layout", "Jayanagar", "Sarjapur Road", "Electronic City",
    "JP Nagar", "Banashankari", "Malleshwaram", "Rajajinagar", "Basavanagudi",
    "Hebbal", "Yelahanka", "KR Puram", "Mahadevapura", "CV Raman Nagar",
    "Brookefield", "Kundalahalli", "AECS Layout", "Domlur", "Ulsoor", "MG Road",
    "Richmond Town", "Shanthi Nagar", "RT Nagar", "Sanjaynagar", "Mathikere",
    "Yeshwanthpur", "RR Nagar", "Kengeri", "Nagarbhavi", "Vijay Nagar",
    "Bannerghatta Road", "Bomanahalli", "Silk Board", "Madiwala", "Ejipura",
    "Frazer Town", "Kammanahalli", "Kalyan Nagar", "Banaswadi", "HRBR Layout",
    "Kasturi Nagar", "Ramamurthy Nagar", "Horamavu", "Vidyaranyapura",

    // Smaller / Granular Localities
    "Munnekolala", "Thubarahalli", "Siddapura", "Immadihalli", "Hagadur",
    "Kadugodi", "Doddanekundi", "Varthur", "Gunjur", "Panathur", "Kadubeesanahalli",
    "Devarabisanahalli", "Kariyammana Agrahara", "Singasandra", "Kudlu Gate",
    "Harlur", "Haralur Road", "Kasavanahalli", "Kaikondrahalli", "Carmelaram",
    "Choodasandra", "Rayasandra", "Koramangala Block 5", "HSR Layout Sector 1",
    "HSR Layout Sector 2", "HSR Layout Sector 3", "HSR Layout Sector 4",
    "HSR Layout Sector 5", "HSR Layout Sector 6", "HSR Layout Sector 7",
    "Adugodi", "Tavarekere", "SG Palya", "Bilekahalli", "Arekere", "Hulimavu",
    "Gottigere", "Uttarahalli", "Kumaraswamy Layout", "Padmanabhanagar",
    "Srinagar", "Girinagar", "Chamarajpet", "Majestic", "Gandhinagar",
    "Vasanth Nagar", "Shivajinagar", "Cox Town", "Benson Town", "Richards Town",
    "Lingarajapuram", "Hennur", "Kothanur", "Geddalahalli", "Thanisandra",
    "Jakkur", "Sahakara Nagar", "Vidyaranyapura", "Peenya", "Jalahalli",
    "Dasarahalli", "Nalagandahalli", "Chansandra", "Gopalan Enterprises",
    "ITPL", "TCS Vydehi", "Hoodi", "Garudacharpalya", "Sadarmangala",
    "Seegehalli", "Belathur", "Chikkalasandra", "Nayandahalli", "Mysore Road",
    "Magadi Road", "Tumkur Road", "Old Madras Road", "Bennigana Halli"
];

let filterTimeout;
function filterAreas() {
    clearTimeout(filterTimeout);
    filterTimeout = setTimeout(() => {
        const input = document.getElementById('delivery-area');
        const autocompleteList = document.getElementById('autocomplete-list');
        const val = input.value.trim().toLowerCase();

        autocompleteList.innerHTML = '';
        validateCheckoutBtn(); // Validate immediately on typing

        if (val.length === 0) {
            autocompleteList.style.display = 'none';
            return;
        }

        // Sort logic: exact matches first, then starts with, then includes
        let matchedAreas = bangaloreAreas.filter(area => area.toLowerCase().includes(val));

        if (matchedAreas.length === 0) {
            autocompleteList.style.display = 'none';
            return;
        }

        // Only show up to 7 matches at a time to keep it clean
        matchedAreas = matchedAreas.slice(0, 7);

        matchedAreas.forEach(area => {
            const li = document.createElement('li');
            // Highlight the matched part
            const regex = new RegExp(`(${val})`, "gi");
            li.innerHTML = area.replace(regex, "<strong>$1</strong>");

            li.onclick = () => {
                input.value = area;
                autocompleteList.style.display = 'none';
                validateCheckoutBtn();
            };
            autocompleteList.appendChild(li);
        });

        autocompleteList.style.display = 'block';
    }, 150); // Small debounce to prevent blocking the main thread
}

// Close autocomplete when clicking outside
document.addEventListener('click', function (e) {
    if (e.target.id !== 'delivery-area') {
        const list = document.getElementById('autocomplete-list');
        if (list) list.style.display = 'none';
    }
});
