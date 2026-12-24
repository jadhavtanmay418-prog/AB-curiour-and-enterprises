const API_URL = "http://127.0.0.1:5000";


// =========================
// LOGIN CHECK
// =========================

const adminId = localStorage.getItem("admin_id");
const username = localStorage.getItem("username");

if (!adminId) {
    window.location.href = "index.html";
}


// =========================
// ELEMENTS
// =========================

const bookingForm =
    document.getElementById("bookingForm");

const customerSelect =
    document.getElementById("customer_id");

const customerDisplay =
    document.getElementById("customerDisplay");

const deliveryBoySelect =
    document.getElementById("delivery_boy_id");

const trackingInput =
    document.getElementById("tracking_id");

const generateTrackingBtn =
    document.getElementById("generateTracking");

const bookingMessage =
    document.getElementById("bookingMessage");

const adminName =
    document.getElementById("adminName");


// =========================
// ADMIN NAME
// =========================

if (adminName && username) {
    adminName.textContent = username;
}


// =========================
// PAGE LOAD
// =========================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadCustomers();

        loadDeliveryBoys();

        generateTrackingId();

    }
);


// =========================
// LOAD CUSTOMERS
// =========================

async function loadCustomers() {

    try {

        const response =
            await fetch(`${API_URL}/customers`);


        if (!response.ok) {

            throw new Error(
                "Customers load nahi hue"
            );

        }


        const customers =
            await response.json();


        customerSelect.innerHTML = `
            <option value="">
                Select Customer
            </option>
        `;


        customers.forEach(
            function (customer) {

                const option =
                    document.createElement("option");


                option.value =
                    customer.customer_id;


                option.textContent =
                    `${customer.name} - ${customer.mobile}`;


                option.dataset.name =
                    customer.name;


                option.dataset.mobile =
                    customer.mobile;


                option.dataset.address =
                    customer.address;


                customerSelect.appendChild(
                    option
                );

            }
        );


    } catch (error) {

        console.error(
            "Customer Error:",
            error
        );

        showMessage(
            "Customers load nahi ho rahe.",
            "error"
        );

    }

}


// =========================
// CUSTOMER SELECT
// =========================

customerSelect.addEventListener(
    "change",
    function () {

        const selectedOption =
            customerSelect.options[
                customerSelect.selectedIndex
            ];


        if (
            !selectedOption ||
            !selectedOption.value
        ) {

            customerDisplay.value = "";

            return;
        }


        customerDisplay.value =
            `Customer #${selectedOption.value}`;

    }
);


// =========================
// LOAD DELIVERY BOYS
// =========================

async function loadDeliveryBoys() {

    try {

        const response =
            await fetch(
                `${API_URL}/delivery-boys`
            );


        if (!response.ok) {

            throw new Error(
                "Delivery boys load nahi hue"
            );

        }


        const deliveryBoys =
            await response.json();


        deliveryBoySelect.innerHTML = `
            <option value="">
                Select Delivery Boy
            </option>
        `;


        deliveryBoys.forEach(
            function (boy) {

                const option =
                    document.createElement("option");


                option.value =
                    boy.id;


                option.textContent =
                    `${boy.name} - ${boy.mobile}`;


                deliveryBoySelect.appendChild(
                    option
                );

            }
        );


    } catch (error) {

        console.error(
            "Delivery Boy Error:",
            error
        );

        showMessage(
            "Delivery boys load nahi ho rahe.",
            "error"
        );

    }

}


// =========================
// GENERATE TRACKING ID
// =========================

if (generateTrackingBtn) {

    generateTrackingBtn.addEventListener(
        "click",
        generateTrackingId
    );

}


function generateTrackingId() {

    const letters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ";


    let prefix = "";


    for (let i = 0; i < 3; i++) {

        prefix +=
            letters.charAt(
                Math.floor(
                    Math.random() *
                    letters.length
                )
            );

    }


    const number =
        Math.floor(
            100000 +
            Math.random() * 900000
        );


    trackingInput.value =
        prefix + number;

}


// =========================
// CREATE BOOKING
// =========================

bookingForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const customerId =
            customerSelect.value;


        const receiverName =
            document.getElementById(
                "receiver_name"
            ).value.trim();


        const receiverMobile =
            document.getElementById(
                "receiver_mobile"
            ).value.trim();


        const deliveryAddress =
            document.getElementById(
                "delivery_address"
            ).value.trim();


        const parcelDetails =
            document.getElementById(
                "parcel_details"
            ).value.trim();


        const charges =
            document.getElementById(
                "charges"
            ).value;


        const deliveryBoyId =
            deliveryBoySelect.value;


        const trackingId =
            trackingInput.value.trim();


        // =========================
        // VALIDATION
        // =========================

        if (!customerId) {

            showMessage(
                "Please select a customer.",
                "error"
            );

            return;
        }


        if (!receiverName) {

            showMessage(
                "Receiver name enter karo.",
                "error"
            );

            return;
        }


        if (
            !/^[0-9]{10}$/.test(
                receiverMobile
            )
        ) {

            showMessage(
                "Valid 10 digit mobile number enter karo.",
                "error"
            );

            return;
        }


        if (!deliveryAddress) {

            showMessage(
                "Delivery address enter karo.",
                "error"
            );

            return;
        }


        if (!parcelDetails) {

            showMessage(
                "Parcel details enter karo.",
                "error"
            );

            return;
        }


        if (
            charges === "" ||
            Number(charges) < 0
        ) {

            showMessage(
                "Valid courier charges enter karo.",
                "error"
            );

            return;
        }


        if (!trackingId) {

            showMessage(
                "Tracking ID required hai.",
                "error"
            );

            return;
        }


        // =========================
        // REQUEST DATA
        // =========================

        const bookingData = {

            customer_id:
                Number(customerId),

            receiver_name:
                receiverName,

            receiver_mobile:
                receiverMobile,

            delivery_address:
                deliveryAddress,

            parcel_details:
                parcelDetails,

            charges:
                Number(charges),

            delivery_boy_id:
                deliveryBoyId
                    ? Number(deliveryBoyId)
                    : null,

            tracking_id:
                trackingId

        };


        try {

            const submitButton =
                document.querySelector(
                    ".submit-booking-btn"
                );


            submitButton.disabled =
                true;


            submitButton.textContent =
                "Creating Booking...";


            const response =
                await fetch(
                    `${API_URL}/bookings`,
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body:
                            JSON.stringify(
                                bookingData
                            )

                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Booking create nahi hui."
                );

            }


            // =========================
            // SUCCESS
            // =========================

            showMessage(
                `Booking created successfully! Tracking ID: ${data.tracking_id}`,
                "success"
            );


            bookingForm.reset();


            customerDisplay.value =
                "";


            generateTrackingId();


        } catch (error) {

            console.error(
                "Booking Error:",
                error
            );


            showMessage(
                error.message ||
                "Booking create nahi hui.",
                "error"
            );

        } finally {

            const submitButton =
                document.querySelector(
                    ".submit-booking-btn"
                );


            submitButton.disabled =
                false;


            submitButton.textContent =
                "Create Booking →";

        }

    }
);


// =========================
// MESSAGE
// =========================

function showMessage(
    text,
    type
) {

    bookingMessage.textContent =
        text;


    bookingMessage.className =
        `booking-message ${type}`;


    bookingMessage.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


// =========================
// LOGOUT
// =========================

function logout() {

    localStorage.removeItem(
        "admin_id"
    );

    localStorage.removeItem(
        "username"
    );


    window.location.href =
        "index.html";

}