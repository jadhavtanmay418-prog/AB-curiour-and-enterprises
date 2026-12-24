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
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", function () {

    const adminName = document.getElementById("adminName");

    if (adminName && username) {
        adminName.textContent = `Welcome, ${username}`;
    }

    loadDashboard();

});


// =========================
// LOAD DASHBOARD
// =========================

async function loadDashboard() {

    try {

        const response = await fetch(`${API_URL}/dashboard`);

        if (!response.ok) {
            throw new Error("Dashboard data load failed");
        }

        const data = await response.json();

        console.log("Dashboard:", data);


        // Existing cards
        setValue("totalCustomers", data.total_customers);
        setValue("totalBookings", data.total_bookings);
        setValue("bookedBookings", data.booked_bookings);
        setValue("deliveredBookings", data.delivered_bookings);
        setValue("totalDeliveryBoys", data.total_delivery_boys);


        // Advanced cards
        setValue(
            "totalRevenue",
            "₹" + Number(data.total_revenue || 0).toFixed(2)
        );

        setValue(
            "todaysBookings",
            data.todays_bookings || 0
        );

        setValue(
            "todaysRevenue",
            "₹" + Number(data.todays_revenue || 0).toFixed(2)
        );

        setValue(
            "inTransit",
            data.in_transit || 0
        );

        setValue(
            "outForDelivery",
            data.out_for_delivery || 0
        );


        // Status summary
        displayStatusSummary(
            data.status_summary || {}
        );


        // Recent bookings
        displayRecentBookings(
            data.recent_bookings || []
        );

    }
    catch (error) {

        console.error("Dashboard Error:", error);

        showError();

    }

}


// =========================
// SET VALUE
// =========================

function setValue(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }

}


// =========================
// RECENT BOOKINGS
// =========================

function displayRecentBookings(bookings) {

    const container =
        document.getElementById("recentBookings");

    if (!container) {
        return;
    }


    if (!bookings.length) {

        container.innerHTML = `
            <div class="empty-dashboard">
                No recent bookings found.
            </div>
        `;

        return;
    }


    let html = `

        <div class="recent-table-wrapper">

            <table class="recent-table">

                <thead>

                    <tr>
                        <th>ID</th>
                        <th>Tracking ID</th>
                        <th>Receiver</th>
                        <th>Mobile</th>
                        <th>Charges</th>
                        <th>Status</th>
                    </tr>

                </thead>

                <tbody>
    `;


    bookings.forEach(function (booking) {

        const status =
            booking.status || "Booked";


        html += `

            <tr>

                <td>
                    <strong>
                        #${booking.booking_id}
                    </strong>
                </td>

                <td>
                    <strong>
                        ${escapeHTML(
                            booking.tracking_id || "-"
                        )}
                    </strong>
                </td>

                <td>
                    ${escapeHTML(
                        booking.receiver_name || "-"
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        booking.receiver_mobile || "-"
                    )}
                </td>

                <td>
                    ₹${Number(
                        booking.charges || 0
                    ).toFixed(2)}
                </td>

                <td>
                    ${getStatusBadge(status)}
                </td>

            </tr>

        `;

    });


    html += `

                </tbody>

            </table>

        </div>

        <div class="recent-footer">

            <a href="bookings.html">
                View All Bookings →
            </a>

        </div>

    `;


    container.innerHTML = html;

}


// =========================
// STATUS SUMMARY
// =========================

function displayStatusSummary(summary) {

    const container =
        document.getElementById("statusSummary");

    if (!container) {
        return;
    }


    const statuses = [
        "Booked",
        "In Transit",
        "Out for Delivery",
        "Delivered"
    ];


    container.innerHTML = "";


    statuses.forEach(function (status) {

        const row =
            document.createElement("div");

        row.className = "status-row";


        row.innerHTML = `

            <span>
                ${escapeHTML(status)}
            </span>

            <strong>
                ${summary[status] || 0}
            </strong>

        `;


        container.appendChild(row);

    });

}


// =========================
// STATUS BADGE
// =========================

function getStatusBadge(status) {

    let className = "status-default";


    if (status === "Booked") {
        className = "status-booked";
    }
    else if (status === "In Transit") {
        className = "status-transit";
    }
    else if (status === "Out for Delivery") {
        className = "status-out";
    }
    else if (status === "Delivered") {
        className = "status-delivered";
    }


    return `
        <span class="dashboard-status ${className}">
            ${escapeHTML(status)}
        </span>
    `;

}


// =========================
// ESCAPE HTML
// =========================

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// =========================
// ERROR
// =========================

function showError() {

    const container =
        document.getElementById("recentBookings");

    if (container) {

        container.innerHTML = `
            <div class="empty-dashboard">
                Dashboard data load failed.
                Check backend server.
            </div>
        `;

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