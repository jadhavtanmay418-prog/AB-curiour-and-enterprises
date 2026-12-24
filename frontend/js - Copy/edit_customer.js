const API_URL = "http://127.0.0.1:5000";

const editForm = document.getElementById("editCustomerForm");
const message = document.getElementById("message");


// =========================
// GET CUSTOMER ID
// =========================

const params = new URLSearchParams(
    window.location.search
);

const customerId = params.get("id");


// =========================
// LOAD CUSTOMER
// =========================

document.addEventListener(
    "DOMContentLoaded",
    loadCustomer
);


async function loadCustomer() {

    if (!customerId) {

        message.textContent =
            "Customer ID nahi mila.";

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/customers/${customerId}`
        );


        const data =
            await response.json();


        if (!response.ok) {

            message.textContent =
                data.message ||
                "Customer nahi mila.";

            return;
        }


        document.getElementById("name").value =
            data.name || "";


        document.getElementById("mobile").value =
            data.mobile || "";


        document.getElementById("address").value =
            data.address || "";


    } catch (error) {

        console.error(
            "Load Customer Error:",
            error
        );


        message.textContent =
            "Backend se connection nahi ho raha.";

    }

}


// =========================
// UPDATE CUSTOMER
// =========================

editForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();


        if (!customerId) {

            message.textContent =
                "Customer ID nahi mila.";

            return;
        }


        const name =
            document.getElementById("name").value.trim();


        const mobile =
            document.getElementById("mobile").value.trim();


        const address =
            document.getElementById("address").value.trim();


        if (!name || !mobile || !address) {

            message.textContent =
                "Please fill all fields.";

            return;
        }


        try {

            const response = await fetch(
                `${API_URL}/customers/${customerId}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        name: name,

                        mobile: mobile,

                        address: address

                    })

                }
            );


            const data =
                await response.json();


            if (response.ok) {

                message.textContent =
                    data.message;


                setTimeout(function() {

                    window.location.href =
                        "customers.html";

                }, 1000);


            } else {

                message.textContent =
                    data.message ||
                    "Customer update nahi hua.";

            }


        } catch (error) {

            console.error(
                "Update Customer Error:",
                error
            );


            message.textContent =
                "Backend se connection nahi ho raha.";

        }

    }
);


// =========================
// LOGOUT
// =========================

function logout() {

    localStorage.removeItem("admin_id");

    localStorage.removeItem("username");

    window.location.href =
        "index.html";
}