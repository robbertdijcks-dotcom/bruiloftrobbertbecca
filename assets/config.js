// Koppeling met het Google Formulier.
// Het Apps Script (maak-rsvp-formulier.gs) zet de juiste waarden voor je klaar
// in het tabblad "Website-config" van de Google Sheet. Plak ze hieronder.
// Zolang action leeg is, laat de site alleen een voorbeeldbevestiging zien.
window.RSVP = {
  "action": "https://docs.google.com/forms/d/e/1FAIpQLSfvq9e_i1mkd2fYPJAPiI1j7_thAKHt8ayrAsG0U1idI4eRgA/formResponse",
  "velden": {
    "naam": "entry.87912432",
    "gast": "entry.1870746354",
    "komt": "entry.1377852410",
    "aantal": "entry.1960360805",
    "gasten": "entry.1797248722",
    "dieet": "entry.416370264",
    "liedje": "entry.1440359652",
    "bericht": "entry.459150045",
    "email": "entry.198095416"
  }
};

// Envelop bij het eerste bezoek: zet op false om hem uit te zetten.
// Gasten zien de envelop één keer; met ?envelop achter het adres zie je hem opnieuw.
window.SITE = { envelop: false };
