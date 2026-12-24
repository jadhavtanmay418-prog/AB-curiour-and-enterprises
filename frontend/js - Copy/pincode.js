const API_URL = "http://127.0.0.1:5000";

const trackForm = document.getElementById("trackForm");
const message = document.getElementById("message");
const trackingResult = document.getElementById("trackingResult");


// =========================
// TRACK SHIPMENT
// =========================

trackForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const trackingId =
        document.getElementById("trackingId")
        .value
        .trim();

    if (!trackingId) {

        message.textContent =
            "Tracking ID enter karo.";

        trackingResult.innerHTML = "";

        return;
    }

    message.textContent = "Searching...";
    trackingResult.innerHTML = "";

    try {

        const response = await fetch(
            `${API_URL}/track/${encodeURIComponent(trackingId)}`
        );

        const data = await response.json();


        if (response.ok) {

            message.textContent =
                "Shipment found";


            trackingResult.innerHTML = `

                <div class="card">

                    <h2>Shipment Details</h2>

                    <p>
                        <strong>Tracking ID:</strong>
                        ${data.tracking_id}
                    </p>

                    <p>
                        <strong>Receiver Name:</strong>
                        ${data.receiver_name}
                    </p>

                    <p>
                        <strong>Receiver Mobile:</strong>
                        ${data.receiver_mobile}
                    </p>

                    <p>
                        <strong>Delivery Address:</strong>
                        ${data.delivery_address}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${data.status}
                    </p>

                    <p>
                        <strong>Booking Date:</strong>
                        ${data.booking_date}
                    </p>

                </div>

            `;

        } else {

            message.textContent =
                data.message ||
                "Tracking ID not found.";

        }

    } catch (error) {

        console.error(
            "Tracking Error:",
            error
        );

        message.textContent =
            "Backend se connection nahi ho raha.";

    }

});


// =========================
// LOGOUT
// =========================

function logout() {

    localStorage.removeItem("admin_id");
    localStorage.removeItem("username");

    window.location.href = "index.html";
}