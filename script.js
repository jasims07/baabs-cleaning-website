// Price Calculator Logic
// Note: The estimator fields (bedrooms, bathrooms, totalPrice) were removed from
// the form, so this function is kept as a safe no-op for the onchange handler.
function calculatePrice() {
  const serviceTypeEl = document.getElementById('serviceType');
  if (!serviceTypeEl) return;
  // Price display no longer exists in the form; function retained for compatibility.
}

// Mobile Navigation Toggle
const mobileMenu = document.getElementById('mobile-menu');
const navLinks = document.getElementById('nav-links');

mobileMenu.addEventListener('click', () => {
  navLinks.classList.toggle('active');
});

// Phone Number Input - Allow only digits
const phoneInput = document.getElementById('phone');

phoneInput.addEventListener('input', function() {
  // Remove any non-digit characters
  this.value = this.value.replace(/\D/g, '');
  // Limit to 10 digits
  if (this.value.length > 10) {
    this.value = this.value.slice(0, 10);
  }
});

// Success popup modal controls
const successModal = document.getElementById('successModal');
const modalMessage = document.getElementById('modalMessage');
const modalCloseBtn = document.getElementById('modalCloseBtn');

function openModal() {
  successModal.classList.add('active');
}

function closeModal() {
  successModal.classList.remove('active');
}

// Close modal when clicking the OK button
modalCloseBtn.addEventListener('click', closeModal);

// Close modal when clicking outside the modal box
successModal.addEventListener('click', function(e) {
  if (e.target === successModal) {
    closeModal();
  }
});

// Close modal when pressing the Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && successModal.classList.contains('active')) {
    closeModal();
  }
});

// Form submission handling - send booking details to baabscleaning@gmail.com
const bookingForm = document.getElementById('bookingForm');

bookingForm.addEventListener('submit', async function(e) {
  e.preventDefault();

  const serviceTypeEl = document.getElementById('serviceType');
  const serviceType = serviceTypeEl.options[serviceTypeEl.selectedIndex].text;
  const phone = document.getElementById('phone').value;
  const location = document.getElementById('location').value;
  const submitBtn = bookingForm.querySelector('.btn-primary');

  // Validate phone number
  if (phone.length !== 10) {
    alert('Please enter a valid 10-digit mobile number.');
    document.getElementById('phone').focus();
    return;
  }

  // Validate location
  if (!location) {
    alert('Please detect your location by clicking the location field.');
    return;
  }

  // Disable button while sending
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
  }

  try {
    // Send the booking details to baabscleaning@gmail.com via FormSubmit.co
    const response = await fetch('https://formsubmit.co/ajax/baabscleaning@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _subject: 'New Booking Request - BAABS CLEANING',
        _template: 'table',
        _captcha: 'false',
        'Service Type': serviceType,
        'Location': location,
        'Contact Number': '+91 ' + phone
      })
    });

    if (!response.ok) {
      throw new Error('FormSubmit request failed');
    }

    modalMessage.textContent = 'Thank you! Your booking request has been sent to BAABS CLEANING. We will call you at +91 ' + phone + ' shortly to confirm your appointment.';
    openModal();
    bookingForm.reset();
  } catch (error) {
    modalMessage.textContent = 'Sorry, there was an error sending your request. Please try again or call us directly at +91 9207053610.';
    openModal();
  } finally {
    // Re-enable button
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm & Schedule';
    }
  }
});

// Location Tracking - Open Google Maps & Detect Current Location
const locationInput = document.getElementById('location');
const locationBtn = document.getElementById('locationBtn');

function detectLocation() {
  if (navigator.geolocation) {
    locationBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
    locationInput.placeholder = 'Detecting your location...';

    navigator.geolocation.getCurrentPosition(
      function(position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Open Google Maps at the current location in a new tab
        window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');

        // Reverse geocode to get the location name
        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`)
          .then(res => res.json())
          .then(data => {
            const address = data.address || {};
            const locationName = address.city || address.town || address.village || address.suburb || address.county || 'Current Location';

            // Populate the input with the detected location
            locationInput.value = locationName;
            locationInput.placeholder = 'Your location';
            locationBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
          })
          .catch(() => {
            // Fallback if reverse geocoding fails
            locationInput.value = 'Current Location';
            locationInput.placeholder = 'Your location';
            locationBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
          });
      },
      function(error) {
        let message = 'Unable to retrieve your location.';
        if (error.code === error.PERMISSION_DENIED) {
          message = 'Location access was denied. Please allow location access in your browser settings.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          message = 'The request to get your location timed out.';
        }
        alert(message);
        locationBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i>';
        locationInput.placeholder = 'Click to detect your location';
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  } else {
    alert('Geolocation is not supported by your browser.');
  }
}

// Detect location when clicking the button
locationBtn.addEventListener('click', function(e) {
  e.preventDefault();
  detectLocation();
});

// Detect location when clicking the input field
locationInput.addEventListener('click', function() {
  detectLocation();
});

// Download App Button - triggers download of BAABS-Cleaning.apk
// (buttons are direct links in the HTML; the browser handles the download)
