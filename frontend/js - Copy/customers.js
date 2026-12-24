const API_URL = "http://127.0.0.1:5000";

const customerForm = document.getElementById("customerForm");
const message = document.getElementById("message");
const tableBody = document.getElementById("customerTableBody");


// =========================
// LOAD CUSTOMERS
// =========================

document.addEventListener("DOMContentLoaded", loadCustomers);

async function loadCustomers() {

    try {

        const response = await fetch(`${API_URL}/customers`);

        if (!response.ok) {
            throw new Error("Customers load nahi hue");
        }

        const customers = await response.json();

        tableBody.innerHTML = "";

        if (customers.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        No customers found
                    </td>
                </tr>
            `;

            return;
        }

        customers.forEach(customer => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${customer.customer_id}</td>

                <td>${customer.name}</td>

                <td>${customer.mobile}</td>

                <td>${customer.address}</td>

                <td>
                    <button onclick="editCustomer(${customer.customer_id})">
                        Edit
                    </button>

                    <button onclick="deleteCustomer(${customer.customer_id})">
                        Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {

        console.error("Customer Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    Backend se customers load nahi ho rahe.
                </td>
            </tr>
        `;
    }
}


// =========================
// ADD CUSTOMER
// =========================

customerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name =
        document.getElementById("name").value;

    const mobile =
        document.getElementById("mobile").value;

    const address =
        document.getElementById("address").value;


    try {

        const response = await fetch(`${API_URL}/customers`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: name,

                mobile: mobile,

                address: address

            })
        });


        const data = await response.json();


        if (response.ok) {

            message.textContent =
                `${data.message} | Customer ID: ${data.customer_id}`;

            customerForm.reset();

            loadCustomers();

        } else {

            message.textContent =
                data.message || "Customer add nahi hua.";
        }


    } catch (error) {

        console.error("Add Customer Error:", error);

        message.textContent =
            "Backend se connection nahi ho raha.";
    }

});


// =========================
// EDIT CUSTOMER
// =========================

function editCustomer(customerId) {

    window.location.href =
        `edit_customer.html?id=${customerId}`;
}


// =========================
// DELETE CUSTOMER
// =========================

async function deleteCustomer(customerId) {

    const confirmDelete =
        confirm("Kya aap is customer ko delete karna chahte ho?");


    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/customers/${customerId}`,
            {
                method: "DELETE"
            }
        );


        const data = await response.json();


        if (response.ok) {

            alert(data.message);

            loadCustomers();

        } else {

            alert(data.message || "Customer delete nahi hua.");
        }


    } catch (error) {

        console.error("Delete Error:", error);

        alert("Backend se connection nahi ho raha.");
    }
}


// =========================
// LOGOUT
// =========================

function logout() {

    localStorage.removeItem("admin_id");

    localStorage.removeItem("username");

    window.location.href = "index.html";
}