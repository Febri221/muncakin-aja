document.addEventListener("DOMContentLoaded", () => {
    const mountains = [
        {
            name: "Gunung Bromo",
            location: "Jawa Timur",
            price: 350000,
            image: "img/bromo.jpg",
            level: "Pemula",
            duration: "1 hari",
            description: "Nikmati sunrise terbaik dan lautan pasir eksotis tanpa perlu trekking berat."
        },
        {
            name: "Gunung Semeru",
            location: "Jawa Timur",
            price: 500000,
            image: "img/semeru.jpg",
            level: "Ekstrem",
            duration: "3–4 hari",
            description: "Atap Pulau Jawa. Tantang fisik dan mental menuju puncak Mahameru yang legendaris."
        },
        {
            name: "Gunung Prau",
            location: "Jawa Tengah",
            price: 250000,
            image: "img/prau.jpg",
            level: "Pemula",
            duration: "2 hari 1 malam",
            description: "Jalur santai dengan bonus pemandangan golden sunrise tercantik di dataran tinggi."
        },
        {
            name: "Gunung Merbabu",
            location: "Jawa Tengah",
            price: 300000,
            image: "img/merbabu.jpg",
            level: "Menengah",
            duration: "2 hari 1 malam",
            description: "Trek panjang yang terbayar lunas oleh hamparan sabana hijau luas nan memukau."
        }
    ];
    const formatCurrency = (amount) => new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);

    const mountainList = document.getElementById("mountain-list");
    if (mountainList) {
        mountains.forEach((mountain) => {
            const card = document.createElement("article");
            card.className = "card";

            const image = document.createElement("img");
            image.className = "card-img";
            image.src = mountain.image;
            image.alt = `Pemandangan ${mountain.name}`;
            image.loading = "lazy";

            const body = document.createElement("div");
            body.className = "card-body";

            const meta = document.createElement("div");
            meta.className = "card-meta";
            const level = document.createElement("span");
            level.className = `level-badge${mountain.level === "Ekstrem" ? " level-advanced" : mountain.level === "Menengah" ? " level-medium" : ""}`;
            level.textContent = mountain.level;
            const duration = document.createElement("span");
            duration.className = "card-duration";
            duration.textContent = mountain.duration;
            meta.append(level, duration);

            const title = document.createElement("h3");
            title.className = "card-title";
            title.textContent = mountain.name;
            const location = document.createElement("span");
            location.className = "card-location";
            location.textContent = mountain.location;
            const description = document.createElement("p");
            description.className = "card-desc";
            description.textContent = mountain.description;

            const priceRow = document.createElement("div");
            priceRow.className = "card-price-row";
            const priceLabel = document.createElement("span");
            priceLabel.textContent = "Mulai dari";
            const price = document.createElement("strong");
            price.className = "card-price";
            price.textContent = formatCurrency(mountain.price);
            priceRow.append(priceLabel, price);

            const button = document.createElement("button");
            button.className = "btn-pesan";
            button.type = "button";
            button.dataset.nama = mountain.name;
            button.textContent = "Lihat paket";

            body.append(meta, title, location, description, priceRow, button);
            card.append(image, body);
            mountainList.append(card);
        });

        mountainList.addEventListener("click", (event) => {
            const button = event.target.closest(".btn-pesan");
            if (!button) return;
            localStorage.setItem("selectedMountain", button.dataset.nama);
            window.location.href = "booking.html";
        });
    }

    const bookingForm = document.getElementById("bookingForm");
    if (bookingForm) {
        const mountainSelect = document.getElementById("gunung");
        const quantityInput = document.getElementById("jumlah");
        const dateInput = document.getElementById("tanggal");
        const selectedMountain = localStorage.getItem("selectedMountain");
        if (selectedMountain && mountains.some((mountain) => mountain.name === selectedMountain)) {
            mountainSelect.value = selectedMountain;
        }

        const today = new Date();
        dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

        const updateSummary = () => {
            const mountain = mountains.find((item) => item.name === mountainSelect.value);
            const quantity = Number(quantityInput.value);
            document.getElementById("summary-mountain-name").textContent = mountain ? mountain.name : "Pilih gunung";
            document.getElementById("summary-unit-price").textContent = mountain ? formatCurrency(mountain.price) : "—";
            document.getElementById("summary-quantity").textContent = `${quantity} orang`;
            document.getElementById("summary-total").textContent = mountain && quantity > 0
                ? formatCurrency(mountain.price * quantity)
                : "Pilih destinasi";
        };

        mountainSelect.addEventListener("change", updateSummary);
        quantityInput.addEventListener("input", updateSummary);
        updateSummary();

        bookingForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!bookingForm.reportValidity()) return;

            const mountain = mountains.find((item) => item.name === mountainSelect.value);
            if (!mountain) {
                mountainSelect.focus();
                return;
            }

            const quantity = Number(quantityInput.value);
            const booking = {
                name: document.getElementById("nama").value.trim(),
                mountain: mountain.name,
                location: mountain.location,
                date: dateInput.value,
                quantity,
                total: mountain.price * quantity,
                code: `MA-${Date.now().toString(36).toUpperCase()}`
            };
            localStorage.setItem("bookingDetails", JSON.stringify(booking));
            window.location.href = "success.html";
        });
    }

    const ticket = document.getElementById("ticket-card");
    if (ticket) {
        const bookingData = localStorage.getItem("bookingDetails");
        const emptyState = document.getElementById("ticket-empty");
        const printButton = document.getElementById("print-ticket");
        printButton.addEventListener("click", () => window.print());

        if (!bookingData) {
            ticket.hidden = true;
            emptyState.hidden = false;
            printButton.hidden = true;
            return;
        }

        const booking = JSON.parse(bookingData);
        const date = new Date(`${booking.date}T00:00:00`);
        const dateLabel = new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(date);
        document.getElementById("ticket-mountain").textContent = booking.mountain;
        document.getElementById("ticket-location").textContent = booking.location;
        document.getElementById("ticket-name").textContent = booking.name;
        document.getElementById("ticket-date").textContent = dateLabel;
        document.getElementById("ticket-quantity").textContent = `${booking.quantity} orang`;
        document.getElementById("ticket-code").textContent = booking.code;
        document.getElementById("ticket-total").textContent = formatCurrency(booking.total);
    }
});
