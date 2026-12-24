const API_URL = "http://127.0.0.1:5000";

const deliveryBoyForm =
    document.getElementById("deliveryBoyForm");

const message =
    document.getElementById("message");

const tableBody =
    document.getElementById("deliveryBoyTableBody");


// =========================
// LOAD DELIVERY BOYS
// =========================

document.addEventListener(
    "DOMContentLoaded",
    loadDeliveryBoys
);


async function loadDeliveryBoys() {

    try {

        const response = await fetch(
            `${API_URL}/delivery-boys`
        );

        if (!response.ok) {
            throw new Error(
                "Delivery boys load nahi hue"
            );
        }

        const deliveryBoys =
            await response.json();

        tableBody.innerHTML = "";


        if (deliveryBoys.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        No delivery boys found
                    </td>
                </tr>
            `;

            return;
        }


        deliveryBoys.forEach(boy => {

            const row =
                document.createElement("tr");

            row.innerHTML = `
                <td>${boy.id}</td>
                <td>${boy.name}</td>
                <td>${boy.mobile}</td>
                <td>${boy.address}</td>
                <td>${boy.status || "Available"}</td>
            `;

            tableBody.appendChild(row);

        });


    } catch (error) {

        console.error(
            "Delivery Boys Error:",
            error
        );

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    Backend se delivery boys
                    load nahi ho rahe.
                </td>
            </tr>
        `;
    }
}


// =========================
// ADD DELIVERY BOY
// =========================

deliveryBoyForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();


        const name =
            document.getElementById("name")
                .value.trim();

        const mobile =
            document.getElementById("mobile")
                .value.trim();

        const address =
            document.getElementById("address")
                .value.trim();


        if (!name || !mobile || !address) {

            message.textContent =
                "Please fill all fields.";

            return;
        }


        try {

            const response = await fetch(
                `${API_URL}/delivery-boys`,
                {

                    method: "POST",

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
                    `${data.message} | ID: ${data.id}`;

                deliveryBoyForm.reset();

                loadDeliveryBoys();

            } else {

                message.textContent =
                    data.message ||
                    "Delivery boy add nahi hua.";

            }


        } catch (error) {

            console.error(
                "Add Delivery Boy Error:",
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