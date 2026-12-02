/* ==========================================================
   SupplyNet - Formulário de adesão
   Valida os campos, monta a mensagem e abre o WhatsApp.
   Nenhum dado é guardado: tudo segue direto para o WhatsApp.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Configuração (edite aqui) ---------- */
  var CONFIG = {
    whatsapp: '5582996278468',   // DDI + DDD + número, só dígitos
    empresa: 'SupplyNet',
    indicadoPor: 'Rafael',
    desconto: 15                 // R$ de desconto pagando até o vencimento
  };

  var form = document.getElementById('form');
  var statusBox = document.getElementById('status');
  var waLink = document.getElementById('wa-link');
  var previewEl = document.getElementById('preview');

  var TEXT_FIELDS = ['nome', 'cpf', 'rg', 'cep', 'cidade', 'endereco', 'numero', 'bairro', 'uf', 'telefone', 'nascimento', 'email'];
  var UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

  /* ---------- Utilidades ---------- */
  function onlyDigits(v) { return String(v).replace(/\D/g, ''); }
  function clean(v) { return String(v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function brl(n) {
    return Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ');
  }
  function formatDate(iso) {
    var p = String(iso).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '';
  }

  /* ---------- Máscaras ---------- */
  var masks = {
    cpf: function (v) {
      v = onlyDigits(v).slice(0, 11);
      return v.replace(/(\d{3})(\d)/, '$1.$2')
              .replace(/(\d{3})(\d)/, '$1.$2')
              .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    },
    telefone: function (v) {
      v = onlyDigits(v).slice(0, 11);
      if (v.length > 10) return v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
      if (v.length > 6) return v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
      if (v.length > 2) return v.replace(/(\d{2})(\d{0,5})/, '($1) $2');
      return v;
    },
    cep: function (v) {
      v = onlyDigits(v).slice(0, 8);
      return v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
    },
    uf: function (v) { return v.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2); },
    numero: function (v) { return v.toUpperCase().replace(/[^0-9A-Z\/\-.]/g, '').slice(0, 8); },
    rg: function (v) {
      return v.toUpperCase().replace(/[^0-9A-Z.\-\/ ]/g, '').slice(0, 20);
    }
  };

  /* ---------- Validações ---------- */
  function validCPF(cpf) {
    cpf = onlyDigits(cpf);
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    for (var t = 9; t < 11; t++) {
      var sum = 0;
      for (var i = 0; i < t; i++) sum += Number(cpf[i]) * (t + 1 - i);
      var dv = ((sum * 10) % 11) % 10;
      if (dv !== Number(cpf[t])) return false;
    }
    return true;
  }

  var rules = {
    nome: function (v) {
      v = clean(v);
      if (!/^[\p{L}' .-]+$/u.test(v) || v.split(' ').length < 2) return 'Informe seu nome e sobrenome.';
      return '';
    },
    cpf: function (v) { return validCPF(v) ? '' : 'CPF inválido. Confira os números.'; },
    rg: function (v) {
      return onlyDigits(v).length >= 5 ? '' : 'Informe o número do RG.';
    },
    cep: function (v) { return onlyDigits(v).length === 8 ? '' : 'Informe o CEP com 8 números.'; },
    cidade: function (v) { return clean(v).length >= 2 ? '' : 'Informe a cidade.'; },
    endereco: function (v) { return clean(v).length >= 3 ? '' : 'Informe a rua ou avenida.'; },
    numero: function (v) {
      if (document.getElementById('sn').checked) return '';
      return /^[0-9A-Za-z\/\-.]{1,8}$/.test(clean(v)) ? '' : 'Informe o número ou marque S/N.';
    },
    uf: function (v) { return UFS.indexOf(clean(v).toUpperCase()) > -1 ? '' : 'Informe a sigla do estado.'; },
    bairro: function (v) { return clean(v).length >= 3 ? '' : 'Informe o bairro.'; },
    telefone: function (v) {
      var d = onlyDigits(v);
      var ddd = Number(d.slice(0, 2));
      if (d.length < 10 || d.length > 11 || ddd < 11) return 'Informe o telefone com DDD.';
      if (d.length === 11 && d[2] !== '9') return 'Celular com 9 dígitos deve começar com 9.';
      return '';
    },
    nascimento: function (v) {
      if (!v) return 'Informe a data de nascimento.';
      var d = new Date(v + 'T00:00:00');
      if (isNaN(d.getTime()) || d.getFullYear() < 1900) return 'Data de nascimento inválida.';
      var now = new Date();
      if (d > now) return 'A data não pode ser no futuro.';
      var age = now.getFullYear() - d.getFullYear();
      var m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      return age >= 18 ? '' : 'É necessário ter 18 anos ou mais.';
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(v)) ? '' : 'Informe um e-mail válido.';
    }
  };

  function setError(id, msg) {
    var err = document.getElementById('err-' + id);
    var input = document.getElementById(id);
    if (err) err.textContent = msg;
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      if (err && msg) input.setAttribute('aria-describedby', 'err-' + id);
    }
  }

  function validateField(id) {
    var el = document.getElementById(id);
    var msg = rules[id](el.value);
    setError(id, msg);
    return !msg;
  }

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el || null;
  }

  function validateAll() {
    var firstInvalid = null;

    TEXT_FIELDS.forEach(function (id) {
      if (!validateField(id) && !firstInvalid) firstInvalid = document.getElementById(id);
    });

    if (!checkedValue('plano')) {
      setError('plano', 'Escolha um plano.');
      firstInvalid = firstInvalid || form.querySelector('input[name="plano"]');
    }
    if (!checkedValue('venc')) {
      setError('venc', 'Escolha o dia do vencimento.');
      firstInvalid = firstInvalid || form.querySelector('input[name="venc"]');
    }
    var consent = document.getElementById('consent');
    if (!consent.checked) {
      setError('consent', 'Para continuar, marque a autorização.');
      firstInvalid = firstInvalid || consent;
    }

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  }

  /* ---------- Mensagem do WhatsApp ---------- */
  function getData() {
    var plano = checkedValue('plano');
    var venc = checkedValue('venc');
    return {
      nome: clean(form.nome.value),
      cpf: clean(form.cpf.value),
      rg: clean(form.rg.value),
      cep: clean(form.cep.value),
      cidade: clean(form.cidade.value),
      uf: clean(form.uf.value).toUpperCase(),
      endereco: clean(form.endereco.value),
      numero: clean(form.numero.value),
      complemento: clean(form.complemento.value),
      bairro: clean(form.bairro.value),
      telefone: clean(form.telefone.value),
      nascimento: formatDate(form.nascimento.value),
      email: clean(form.email.value),
      venc: venc ? venc.value : '',
      planoNome: plano ? plano.getAttribute('data-nome') : '',
      planoPreco: plano ? Number(plano.getAttribute('data-preco')) : 0
    };
  }

  function formatAddress(d) {
    if (!d.endereco) return '';
    var out = d.endereco;
    if (d.numero) out += ', ' + (d.numero === 'S/N' ? 'S/N' : 'nº ' + d.numero);
    if (d.complemento) out += ' - ' + d.complemento;
    return out;
  }

  function buildMessage(d, preview) {
    var dash = '—';
    function v(x) { return x || (preview ? dash : ''); }
    var plano = d.planoNome ? d.planoNome + ' - ' + brl(d.planoPreco) + '/mês' : v('');
    return [
      '*Novo pré-cadastro - ' + CONFIG.empresa + '*',
      'Cliente indicado por *' + CONFIG.indicadoPor + '*',
      '',
      '*Dados*',
      'Nome: ' + v(d.nome),
      'CPF: ' + v(d.cpf),
      'RG: ' + v(d.rg),
      'CEP: ' + v(d.cep),
      'Endereço: ' + v(formatAddress(d)),
      'Bairro: ' + v(d.bairro),
      'Cidade/UF: ' + v(d.cidade ? d.cidade + (d.uf ? ' - ' + d.uf : '') : ''),
      'Telefone: ' + v(d.telefone),
      'Data Nasc: ' + v(d.nascimento),
      'E-mail: ' + v(d.email),
      'Data Venc: ' + (d.venc ? 'dia ' + d.venc : v('')),
      'Plano: ' + plano,
      '',
      'Desconto de ' + brl(CONFIG.desconto) + ' pagando até o vencimento.',
      'Solicito a consulta de disponibilidade no endereço informado.'
    ].join('\n');
  }

  function updatePreview() {
    previewEl.textContent = buildMessage(getData(), true);
  }

  /* ---------- Eventos ---------- */
  ['cpf', 'telefone', 'rg', 'cep', 'uf', 'numero'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () {
      el.value = masks[id](el.value);
    });
  });

  TEXT_FIELDS.forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('blur', function () { if (el.value) validateField(id); });
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true') validateField(id);
    });
  });

  form.addEventListener('change', function (e) {
    var n = e.target.name;
    if (n === 'plano') setError('plano', '');
    if (n === 'venc') setError('venc', '');
    if (n === 'consent') setError('consent', '');
  });

  /* ---------- CEP: busca automática (ViaCEP) ---------- */
  var cepEl = document.getElementById('cep');
  var cepStatus = document.getElementById('cep-status');
  var snEl = document.getElementById('sn');
  var numeroEl = document.getElementById('numero');
  var lastCep = '';
  var reqId = 0;

  function setCepStatus(state, msg) {
    cepStatus.textContent = msg || '';
    if (state) cepStatus.setAttribute('data-state', state);
    else cepStatus.removeAttribute('data-state');
  }

  function fillAuto(id, value) {
    var el = document.getElementById(id);
    value = clean(value);
    if (!value) return;
    el.value = value;
    el.classList.add('auto');
    setError(id, '');
  }

  function lookupCEP() {
    var cep = onlyDigits(cepEl.value);
    if (cep.length !== 8) { lastCep = ''; setCepStatus('', ''); return; }
    if (cep === lastCep) return;
    lastCep = cep;
    setError('cep', '');

    var myReq = ++reqId;
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    setCepStatus('', 'Buscando endereço...');

    fetch('https://viacep.com.br/ws/' + cep + '/json/', ctl ? { signal: ctl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (data) {
        clearTimeout(timer);
        if (myReq !== reqId) return;
        if (data.erro) {
          setCepStatus('err', 'CEP não encontrado. Confira os números ou preencha o endereço abaixo.');
          return;
        }
        fillAuto('endereco', data.logradouro);
        fillAuto('bairro', data.bairro);
        fillAuto('cidade', data.localidade);
        fillAuto('uf', data.uf);
        setCepStatus('ok', 'Endereço encontrado. Agora informe o número e o complemento.');
        updatePreview();
        if (document.activeElement === cepEl && !numeroEl.disabled) numeroEl.focus();
      })
      .catch(function () {
        clearTimeout(timer);
        if (myReq !== reqId) return;
        lastCep = '';
        setCepStatus('err', 'Não foi possível buscar agora. Preencha o endereço manualmente.');
      });
  }

  cepEl.addEventListener('input', lookupCEP);

  snEl.addEventListener('change', function () {
    if (snEl.checked) {
      numeroEl.value = 'S/N';
      numeroEl.disabled = true;
      setError('numero', '');
    } else {
      numeroEl.disabled = false;
      numeroEl.value = '';
      numeroEl.focus();
    }
    updatePreview();
  });

  form.addEventListener('input', function (e) {
    if (e.target.classList) e.target.classList.remove('auto');
    updatePreview();
  });
  form.addEventListener('change', updatePreview);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateAll()) return;

    var msg = buildMessage(getData(), false);
    var url = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg);

    waLink.href = url;
    statusBox.hidden = false;

    var win = window.open(url, '_blank', 'noopener');
    if (!win) window.location.href = url;
  });

  /* ---------- Início ---------- */
  var today = new Date();
  var pad = function (n) { return String(n).padStart(2, '0'); };
  document.getElementById('nascimento').max =
    today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
  document.getElementById('year').textContent = today.getFullYear();
  updatePreview();
})();
