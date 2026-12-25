document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    const departInput = document.getElementById('departDate');
    const returnInput = document.getElementById('returnDate');
    
    // Yyyy-mm-dd format
    const formatDate = (date) => {
        const d = new Date(date);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().split('T')[0];
    };
    
    departInput.value = formatDate(today);
    departInput.min = formatDate(today);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    returnInput.value = formatDate(nextWeek);
    returnInput.min = formatDate(today);

    const tripRadios = document.querySelectorAll('input[name="trip"]');
    const returnGroup = document.getElementById('returnDateGroup');
    
    tripRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'one') {
                returnGroup.style.opacity = '0.5';
                returnGroup.style.pointerEvents = 'none';
                returnInput.disabled = true;
            } else {
                returnGroup.style.opacity = '1';
                returnGroup.style.pointerEvents = 'auto';
                returnInput.disabled = false;
            }
        });
    });

    const swapBtn = document.getElementById('swapBtn');
    const originInput = document.getElementById('origin');
    const destInput = document.getElementById('destination');

    swapBtn.addEventListener('click', () => {
        const temp = originInput.value;
        originInput.value = destInput.value;
        destInput.value = temp;
    });

    const airlines = [
        { name: 'Turkish Airlines', code: 'TK' },
        { name: 'Pegasus Airlines', code: 'PC' },
        { name: 'SunExpress', code: 'XQ' },
        { name: 'AeroLine', code: 'AL' }
    ];

    function generateMockFlights(origin, destination) {
        const flights = [];
        const count = Math.floor(Math.random() * 5) + 3; // 3 to 7 flights

        for (let i = 0; i < count; i++) {
            const airline = airlines[Math.floor(Math.random() * airlines.length)];
            const depHour = Math.floor(Math.random() * 18) + 5; 
            const depMin = Math.floor(Math.random() * 12) * 5;
            
            const durationHrs = Math.floor(Math.random() * 3) + 1;
            const durationMins = Math.floor(Math.random() * 12) * 5;
            
            let arrHour = depHour + durationHrs;
            let arrMin = depMin + durationMins;
            if (arrMin >= 60) { arrHour++; arrMin -= 60; }
            if (arrHour >= 24) { arrHour -= 24; }

            const formatTime = (h, m) => `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
            
            const isDirect = Math.random() > 0.3;
            const price = Math.floor(Math.random() * 3000) + 900; 

            flights.push({
                id: `FL-${Math.floor(Math.random()*10000)}`,
                airline: airline,
                departure: formatTime(depHour, depMin),
                arrival: formatTime(arrHour, arrMin),
                duration: `${durationHrs}s ${durationMins}d`,
                durationTotalMins: (durationHrs * 60) + durationMins,
                originCode: origin.substring(0, 3).toUpperCase() || 'IST',
                destCode: destination.substring(0, 3).toUpperCase() || 'ESB',
                isDirect: isDirect,
                stops: isDirect ? 'Direkt' : '1 Aktarma',
                price: price
            });
        }
        return flights;
    }

    const searchForm = document.getElementById('searchForm');
    const resultsSection = document.getElementById('resultsSection');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const flightList = document.getElementById('flightList');
    const resultsTitle = document.getElementById('resultsTitle');

    let currentFlights = [];

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const origin = originInput.value || 'İstanbul';
        const dest = destInput.value || 'Ankara';
        
        resultsSection.classList.remove('hidden');
        flightList.innerHTML = '';
        loadingSpinner.classList.remove('hidden');
        resultsTitle.textContent = `${origin} ➔ ${dest} Uçuşları`;

        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        setTimeout(() => {
            loadingSpinner.classList.add('hidden');
            currentFlights = generateMockFlights(origin, dest);
            sortAndRenderFlights('price'); // Default sort
        }, 1500);
    });

    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            const target = e.target;
            target.classList.add('active');
            
            const sortBy = target.getAttribute('data-sort');
            sortAndRenderFlights(sortBy);
        });
    });

    function sortAndRenderFlights(sortBy) {
        let sorted = [...currentFlights];
        
        if (sortBy === 'price') {
            sorted.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'duration') {
            sorted.sort((a, b) => a.durationTotalMins - b.durationTotalMins);
        } else if (sortBy === 'recommended') {
            sorted.sort((a, b) => {
                const scoreA = a.price + (a.isDirect ? 0 : 500);
                const scoreB = b.price + (b.isDirect ? 0 : 500);
                return scoreA - scoreB;
            });
        }

        renderFlights(sorted);
    }

    function renderFlights(flights) {
        flightList.innerHTML = '';
        
        if (flights.length === 0) {
            flightList.innerHTML = `<div class="glass-panel" style="text-align:center; padding:3rem;"><p>Üzgünüz, kriterlerinize uygun uçuş bulunamadı.</p></div>`;
            return;
        }

        flights.forEach((flight, index) => {
            const card = document.createElement('div');
            card.className = 'flight-card';
            card.style.animation = `fadeInUp 0.5s ease-out ${index * 0.1}s backwards`;

            card.innerHTML = `
                <div class="airline-info">
                    <div class="airline-logo">${flight.airline.code}</div>
                    <div class="airline-name">${flight.airline.name}</div>
                </div>
                
                <div class="flight-times">
                    <div class="time-box">
                        <div class="time">${flight.departure}</div>
                        <div class="airport">${flight.originCode}</div>
                    </div>
                    
                    <div class="duration-box">
                        <div class="duration-text">${flight.duration}</div>
                        <div class="line-container">
                            <div class="line"></div>
                            <i class="fa-solid fa-plane plane-icon"></i>
                        </div>
                        <div class="stops ${flight.isDirect ? '' : 'has-stops'}">${flight.stops}</div>
                    </div>
                    
                    <div class="time-box">
                        <div class="time">${flight.arrival}</div>
                        <div class="airport">${flight.destCode}</div>
                    </div>
                </div>
                
                <div class="price-section">
                    <div class="price">${flight.price.toLocaleString('tr-TR')} ₺</div>
                    <button class="btn-select">Seç</button>
                </div>
            `;
            flightList.appendChild(card);
        });
    }
});
