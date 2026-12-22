// Pension Primer e-book form, used in two places:
// - Home page pop-up card (#ppCard): slides in after the visitor scrolls 35%
//   of the page. Closing hides it for this visit (sessionStorage); getting
//   the book hides it for good (localStorage).
// - pension-primer.html (#ppCard with class pp-inline): the form sits in the
//   page and always shows, with no scroll trigger and no close button.
// Both post to the "Pension Primer Download" Google Form through a hidden
// iframe. Field names are that form's entry IDs; keep them in sync.
(function () {
  var card = document.getElementById('ppCard');
  if (!card) return;
  var form = document.getElementById('ppForm');
  var frame = document.getElementById('ppIframe');
  var submitBtn = document.getElementById('ppSubmit');
  var errorEl = document.getElementById('ppError');
  var phone = document.getElementById('pp-phone');
  var PDF = 'downloads/pension-primer.pdf';
  var pending = false, timer = null;

  function get(store, key) { try { return window[store].getItem(key) === '1'; } catch (e) { return false; } }
  function set(store, key) { try { window[store].setItem(key, '1'); } catch (e) {} }

  if (!card.classList.contains('pp-inline')) {
    if (get('localStorage', 'cyop_primer_got') || get('sessionStorage', 'cyop_primer_closed')) return;

    var show = function () {
      window.removeEventListener('scroll', onScroll);
      card.classList.add('pp-hidden');
      card.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.remove('pp-hidden'); }); });
    };
    var onScroll = function () {
      var room = document.documentElement.scrollHeight - window.innerHeight;
      if (room <= 0 || window.scrollY / room >= 0.35) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    document.getElementById('ppClose').addEventListener('click', function () {
      set('sessionStorage', 'cyop_primer_closed');
      card.hidden = true;
    });

    document.getElementById('ppOpen').addEventListener('click', function () {
      document.getElementById('ppTeaser').hidden = true;
      form.hidden = false;
      document.getElementById('pp-name').focus();
    });
  }

  // Phone is optional, but if given it needs 10 to 15 digits.
  function checkPhone() {
    var digits = phone.value.replace(/\D/g, '').length;
    phone.setCustomValidity(phone.value.trim() === '' || (digits >= 10 && digits <= 15) ? '' : 'Please enter a phone number with at least 10 digits, or leave it blank.');
  }
  phone.addEventListener('input', checkPhone);

  function showError() {
    pending = false;
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Me the Book';
    errorEl.textContent = "We couldn't send your request. Please try again, or email admin@createyourownpension.org.";
    errorEl.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (pending) return;
    checkPhone();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    pending = true;
    errorEl.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    timer = setTimeout(showError, 15000);
    form.submit();
  });

  // Google's reply loading in the hidden iframe means the response arrived.
  frame.addEventListener('load', function () {
    if (!pending) return;
    pending = false;
    clearTimeout(timer);
    set('localStorage', 'cyop_primer_got');
    if (typeof cyopTrack === 'function') cyopTrack('trackCustom', 'PrimerDownload');
    form.hidden = true;
    document.getElementById('ppDone').hidden = false;
    var a = document.createElement('a');
    a.href = PDF;
    a.download = 'Pension-Primer.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
})();
