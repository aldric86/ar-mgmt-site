(function(){
  var strip=document.querySelector('.strip');
  document.querySelectorAll('.ctl button').forEach(function(b){
    b.addEventListener('click',function(){
      var item=strip.querySelector('li');
      var step=item.getBoundingClientRect().width+14;
      var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      strip.scrollBy({left:step*Number(b.dataset.dir)*2,behavior:reduce?'auto':'smooth'});
    });
  });

  document.querySelectorAll('.ph img').forEach(function(img){
    img.addEventListener('error',function(){img.style.display='none';});
  });

  var form=document.getElementById('form');
  var status=document.getElementById('status');
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    status.className='';
    if(!form.checkValidity()){
      form.reportValidity();
      status.textContent='Merci de compléter les champs obligatoires.';
      status.className='err';
      return;
    }
    var btn=form.querySelector('button[type=submit]');
    btn.disabled=true;
    status.textContent='Envoi en cours…';
    var data=new FormData(form);
    fetch('https://formsubmit.co/ajax/contact@ar-mgmt.fr',{method:'POST',body:data,headers:{'Accept':'application/json'}})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok&&String(j.success)!=='false'};});})
      .then(function(res){
        if(!res.ok) throw new Error('send');
        form.reset();
        status.textContent='Demande envoyée. Réponse sous 24 h en semaine.';
        status.className='ok';
      })
      .catch(function(){
        status.innerHTML='L\'envoi a échoué. Écrivez à <a href="mailto:contact@ar-mgmt.fr">contact@ar-mgmt.fr</a>.';
        status.className='err';
      })
      .then(function(){btn.disabled=false;});
  });
})();
