const API_URL = "http://127.0.0.1:5000";

let allBookings = [];


// =========================
// LOGIN CHECK
// =========================

const adminId = localStorage.getItem("admin_id");
const username = localStorage.getItem("username");

if (!adminId) {
    window.location.href = "index.html";
}


// =========================
// ADMIN NAME
// =========================

const adminName = document.getElementById("adminName");

if (adminName && username) {
    adminName.textContent = username;
}


// =========================
// LOAD BOOKINGS
// =========================

document.addEventListener("DOMContentLoaded", function () {

    loadBookings();

    const searchInput =
        document.getElementById("searchInput");

    const statusFilter =
        document.getElementById("statusFilter");


    if (searchInput) {
        searchInput.addEventListener(
            "input",
            filterBookings
        );
    }


    if (statusFilter) {
        statusFilter.addEventListener(
            "change",
            filterBookings
        );
    }

});


// =========================
// GET BOOKINGS
// =========================

async function loadBookings() {

    const tableBody =
        document.getElementById(
            "bookingsTableBody"
        );

    try {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center; padding:30px;">
                    Loading bookings...
                </td>
            </tr>
        `;


        const response =
            await fetch(`${API_URL}/bookings`);


        if (!response.ok) {
            throw new Error(
                "Bookings load nahi hui"
            );
        }


        allBookings =
            await response.json();


        displayBookings(allBookings);


    } catch (error) {

        console.error(
            "Bookings Error:",
            error
        );


        tableBody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center; padding:30px; color:#dc2626;">
                    Bookings load nahi ho rahi hain.
                </td>
            </tr>
        `;

    }

}


// =========================
// DISPLAY BOOKINGS
// =========================

function displayBookings(bookings) {

    const tableBody =
        document.getElementById(
            "bookingsTableBody"
        );

    const bookingCount =
        document.getElementById(
            "bookingCount"
        );


    if (bookingCount) {

        bookingCount.textContent =
            `${bookings.length} booking${bookings.length !== 1 ? "s" : ""}`;

    }


    if (bookings.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center; padding:35px;">
                    No bookings found.
                </td>
            </tr>
        `;

        return;
    }


    tableBody.innerHTML = "";


    bookings.forEach(function (booking) {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                #${booking.booking_id}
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
                ${escapeHTML(
                    booking.delivery_address || "-"
                )}
            </td>


            <td>
                ₹${Number(
                    booking.charges || 0
                ).toFixed(2)}
            </td>


            <td>
                ${getStatusBadge(
                    booking.status
                )}
            </td>


            <td>
                ${formatDate(
                    booking.booking_date
                )}
            </td>

        `;


        tableBody.appendChild(row);

    });

}


// =========================
// SEARCH + FILTER
// =========================

function filterBookings() {

    const searchInput =
        document.getElementById(
            "searchInput"
        );


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const search =
        searchInput
            ? searchInput.value
                .toLowerCase()
                .trim()
            : "";


    const status =
        statusFilter
            ? statusFilter.value
            : "all";


    const filtered =
        allBookings.filter(
            function (booking) {


                const tracking =
                    String(
                        booking.tracking_id || ""
                    ).toLowerCase();


                const receiver =
                    String(
                        booking.receiver_name || ""
                    ).toLowerCase();


                const mobile =
                    String(
                        booking.receiver_mobile || ""
                    ).toLowerCase();


                const matchesSearch =
                    tracking.includes(search) ||
                    receiver.includes(search) ||
                    mobile.includes(search);


                const matchesStatus =
                    status === "all" ||
                    booking.status === status;


                return (
                    matchesSearch &&
                    matchesStatus
                );

            }
        );


    displayBookings(filtered);

}


// =========================
// STATUS BADGE
// =========================

function getStatusBadge(status) {

    const safeStatus =
        status || "Booked";


    let className =
        "status-badge";


    if (safeStatus === "Booked") {

        className +=
            " status-booked";

    } else if (safeStatus === "In Transit") {

        className +=
            " status-transit";

    } else if (
        safeStatus === "Out for Delivery"
    ) {

        className +=
            " status-out";

    } else if (safeStatus === "Delivered") {

        className +=
            " status-delivered";

    }


    return `
        <span class="${className}">
            ${escapeHTML(safeStatus)}
        </span>
    `;

}


// =========================
// DATE FORMAT
// =========================

function formatDate(dateValue) {

    if (!dateValue) {
        return "-";
    }


    const date =
        new Date(dateValue);


    if (isNaN(date.getTime())) {
        return String(dateValue);
    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


// =========================
// HTML SAFETY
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