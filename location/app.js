{
  const form = document.getElementById('f');
  const val = id => document.getElementById(id).value.trim();
  const fr = d => d.split('-').reverse().join('/');
  document.getElementById('au').addEventListener('input', e => e.target.setCustomValidity(''));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const end = document.getElementById('au');
    if (val('au') <= val('du')) {
      end.setCustomValidity("La date de départ doit suivre la date d'arrivée.");
      end.reportValidity();
      return;
    }
    const subject = `Demande de location à Poitiers, ${val('soc')}`;
    const body = [
      'Bonjour,', '',
      `Société : ${val('soc')}`,
      `Dates : du ${fr(val('du'))} au ${fr(val('au'))}`,
      `Nombre de personnes : ${val('nb')}`,
      `Précisions : ${val('msg') || 'aucune'}`, ''
    ].join('\r\n');
    location.href = 'mailto:location-maison86@ar-mgmt.fr?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.getElementById('st').textContent = "Si rien ne s'ouvre, écrivez à location-maison86@ar-mgmt.fr ou appelez le 06 24 63 76 70.";
  });
}
