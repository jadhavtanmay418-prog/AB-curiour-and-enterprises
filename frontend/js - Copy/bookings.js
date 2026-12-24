// =========================
// API
// =========================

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
                    style="text-align:center; padding:30px;">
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


        const currentStatus =
            booking.status || "Booked";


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

                <select
                    class="booking-status"
                    data-id="${booking.booking_id}"
                    onchange="updateBookingStatus(this)"
                    style="
                        padding:6px 10px;
                        border-radius:6px;
                        border:1px solid #ccc;
                        cursor:pointer;
                    "
                >

                    <option value="Booked"
                        ${currentStatus === "Booked" ? "selected" : ""}>
                        Booked
                    </option>


                    <option value="In Transit"
                        ${currentStatus === "In Transit" ? "selected" : ""}>
                        In Transit
                    </option>


                    <option value="Out for Delivery"
                        ${currentStatus === "Out for Delivery" ? "selected" : ""}>
                        Out for Delivery
                    </option>


                    <option value="Delivered"
                        ${currentStatus === "Delivered" ? "selected" : ""}>
                        Delivered
                    </option>

                </select>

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
// UPDATE BOOKING STATUS
// =========================

async function updateBookingStatus(selectElement) {

    const bookingId =
        selectElement.dataset.id;

    const newStatus =
        selectElement.value;


    try {

        selectElement.disabled = true;


        const response =
            await fetch(
                `${API_URL}/bookings/${bookingId}/status`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );


        const data =
            await response.json();


        if (!response.ok) {
            throw new Error(
                data.message ||
                "Status update failed"
            );
        }


        // Update local booking data
        const booking =
            allBookings.find(
                function (item) {
                    return String(item.booking_id) ===
                        String(bookingId);
                }
            );


        if (booking) {
            booking.status = newStatus;
        }


        alert(
            "Status updated successfully!"
        );


    } catch (error) {

        console.error(
            "Status Update Error:",
            error
        );


        alert(
            "Status update nahi hua."
        );


        // Reload old status
        loadBookings();


    } finally {

        selectElement.disabled = false;

    }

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

                const matchesSearch =
                    !search ||
                    String(
                        booking.tracking_id || ""
                    )
                        .toLowerCase()
                        .includes(search) ||

                    String(
                        booking.receiver_name || ""
                    )
                        .toLowerCase()
                        .includes(search) ||

                    String(
                        booking.receiver_mobile || ""
                    )
                        .toLowerCase()
                        .includes(search);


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
// FORMAT DATE
// =========================

function formatDate(dateValue) {

    if (!dateValue) {
        return "-";
    }


    const date =
        new Date(dateValue);


    if (isNaN(date.getTime())) {
        return dateValue;
    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}