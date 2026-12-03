/* Supabase integration for the static GitHub Pages version of Sehatuna. */
(function () {
  'use strict';
  const cfg = window.SEHATUNA_SUPABASE_CONFIG || {};
  const ready = !!(window.supabase && cfg.url && cfg.publishableKey);
  let client = null;
  let currentUser = null;
  const DATA_KEYS = [
    'sehatna_user_appts_v1','sehatna_user_meds_v1','sehatna_attended_appts_v1',
    'sehatna_appt_summaries_v1','sehatna_escort_assignments_v1','sehatna_after_appointment_v1',
    'sehatna_custom_holders_v1','sehatna_user_reports_v1','sehatna_user_prefs_v1'
  ];
  const rawGet = Storage.prototype.getItem;
  const rawSet = Storage.prototype.setItem;
  const rawRemove = Storage.prototype.removeItem;
  let activeScope = null;
  let storagePatched = false;

  function scopedKey(key, uid) { return `__sehatuna_user_${uid}_${key}`; }
  function activateLocalScope(uid) {
    const lastUid = rawGet.call(localStorage, 'sehatuna_last_local_scope');
    const firstLegacyMigration = !lastUid && !!uid;
    DATA_KEYS.forEach(key => {
      const scoped = scopedKey(key, uid);
      const saved = rawGet.call(localStorage, scoped);
      if (saved !== null) {
        rawSet.call(localStorage, key, saved);
      } else {
        // Keep pre-V6 browser data local as a backup, but never silently upload it
        // or expose it to the first signed-in account.
        if (firstLegacyMigration) {
          const legacy = rawGet.call(localStorage, key);
          if (legacy !== null) rawSet.call(localStorage, `__sehatuna_legacy_backup_${key}`, legacy);
        }
        rawRemove.call(localStorage, key);
      }
    });
    rawSet.call(localStorage, 'sehatuna_last_local_scope', uid);
    activeScope = uid;
    if (!storagePatched) {
      Storage.prototype.getItem = function (key) {
        if (this === localStorage && DATA_KEYS.includes(String(key)) && activeScope) {
          return rawGet.call(this, scopedKey(String(key), activeScope));
        }
        return rawGet.call(this, key);
      };
      Storage.prototype.setItem = function (key, value) {
        if (this === localStorage && DATA_KEYS.includes(String(key)) && activeScope) {
          rawSet.call(this, scopedKey(String(key), activeScope), String(value));
        }
        return rawSet.call(this, key, value);
      };
      Storage.prototype.removeItem = function (key) {
        if (this === localStorage && DATA_KEYS.includes(String(key)) && activeScope) {
          rawRemove.call(this, scopedKey(String(key), activeScope));
        }
        return rawRemove.call(this, key);
      };
      storagePatched = true;
    }
  }

  function toast(message) {
    if (typeof window.showToast === 'function') window.showToast(message);
    else console.log(message);
  }
  function showLogin() {
    const el = document.getElementById('loginScreen');
    if (el) { el.style.display = ''; el.classList.remove('hidden'); }
    document.body.classList.add('app-locked');
  }
  function hideLogin() {
    try { sessionStorage.setItem('sehatna_logged_in', '1'); } catch (_) {}
    if (typeof window.hideLoginScreen === 'function') window.hideLoginScreen();
    else {
      const el = document.getElementById('loginScreen');
      if (el) { el.classList.add('hidden'); document.body.classList.remove('app-locked'); }
    }
  }
  function authMessage(error) {
    const map = {
      'Invalid login credentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      'Email not confirmed': 'أكّدي بريدك الإلكتروني أولًا ثم سجّلي الدخول.',
      'User already registered': 'هذا البريد مسجّل مسبقًا. جرّبي تسجيل الدخول.'
    };
    return map[error?.message] || error?.message || 'تعذّر إكمال العملية.';
  }

  if (!ready) {
    console.error('Supabase config or CDN library is missing.');
    showLogin();
    return;
  }

  client = window.supabase.createClient(cfg.url, cfg.publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.sehatnaSupabase = client;

  const cloud = {
    isAuthenticated: () => !!currentUser,
    getUser: () => currentUser,
    async requireUser() {
      if (!currentUser) throw new Error('سجّلي الدخول أولًا.');
      return currentUser;
    },
    async recordAttendance(a) {
      const user = await this.requireUser();
      const row = {
        user_id: user.id, client_ref: a.id,
        hospital: a.hospital || '', clinic: a.clinic || '', doctor: a.doctor || '',
        appointment_date: a.date || null, appointment_time: a.time || null,
        owner_key: a.personKey || 'me', owner_label: a.personLabel || '',
        status: 'attended', attended_at: new Date().toISOString()
      };
      const { error } = await client.from('appointments').upsert(row, { onConflict: 'user_id,client_ref' });
      if (error) throw error;
      return true;
    },
    async undoAttendance(id) {
      const user = await this.requireUser();
      const { error } = await client.from('appointments').update({ status: 'scheduled', attended_at: null, after_details: {} })
        .eq('user_id', user.id).eq('client_ref', String(id));
      if (error) throw error;
      return true;
    },
    async saveAfterDetails(id, details) {
      const user = await this.requireUser();
      const safeDetails = {
        summary: String(details.summary || '').slice(0, 8000),
        medicationStatus: details.medicationStatus || 'continue',
        newMedsText: String(details.newMedsText || '').slice(0, 2000),
        attachments: (details.attachments || []).map(f => ({ name: String(f.name || '').slice(0, 200), type: String(f.type || '').slice(0, 100), size: Number(f.size || 0), kind: String(f.kind || '') })),
        savedAt: new Date().toISOString()
      };
      const { error } = await client.from('appointments').upsert({
        user_id: user.id, client_ref: String(id), after_details: safeDetails
      }, { onConflict: 'user_id,client_ref' });
      if (error) throw error;
      return { saved: true };
    },
    async syncAppointments(items) {
      const user = await this.requireUser();
      if (!Array.isArray(items) || !items.length) return;
      const rows = items.map(a => ({
        user_id: user.id, client_ref: String(a.id), hospital: a.hospital || '', clinic: a.clinic || '',
        doctor: a.doctor || '', appointment_date: a.date || null, appointment_time: a.time || null,
        owner_key: a.owner || 'me', owner_label: a.ownerLabel || '', status: a.isPast ? 'past' : 'scheduled'
      }));
      const { error } = await client.from('appointments').upsert(rows, { onConflict: 'user_id,client_ref' });
      if (error) throw error;
    },
    async syncMedications(items) {
      const user = await this.requireUser();
      if (!Array.isArray(items) || !items.length) return;
      const rows = items.map(m => ({
        user_id: user.id, client_ref: String(m.id), name: String(m.name || '').slice(0,200),
        dose: String(m.dose || '').slice(0,100), medication_type: String(m.type || '').slice(0,80),
        method: String(m.method || '').slice(0,100), instructions: String(m.instructions || '').slice(0,2000),
        duration: String(m.duration || '').slice(0,100), owner_key: String(m.owner || 'me'),
        frequency: String(m.frequency || ''), frequency_label: String(m.frequencyLabel || ''),
        times: Array.isArray(m.times) ? m.times : [], first_dose: m.firstDose || null
      }));
      const { error } = await client.from('medications').upsert(rows, { onConflict: 'user_id,client_ref' });
      if (error) throw error;
    },
    async deleteAppointment(id) {
      const user = await this.requireUser();
      const { error } = await client.from('appointments').delete().eq('user_id', user.id).eq('client_ref', String(id));
      if (error) throw error;
      return true;
    },
    async deleteMedication(id) {
      const user = await this.requireUser();
      const { error } = await client.from('medications').delete().eq('user_id', user.id).eq('client_ref', String(id));
      if (error) throw error;
      return true;
    },
    async recordMedicationEvent(medicationRef, eventType) {
      const user = await this.requireUser();
      if (!medicationRef) return;
      const { error } = await client.from('medication_events').insert({
        user_id: user.id, medication_ref: String(medicationRef), event_type: eventType,
        occurred_at: new Date().toISOString()
      });
      if (error) throw error;
    },
    async hydrateLocalData() {
      const user = await this.requireUser();
      const [{ data: appts, error: apptError }, { data: meds, error: medError }] = await Promise.all([
        client.from('appointments').select('*').eq('user_id', user.id),
        client.from('medications').select('*').eq('user_id', user.id).eq('active', true)
      ]);
      if (apptError) throw apptError;
      if (medError) throw medError;
      const localAppts = JSON.parse(localStorage.getItem('sehatna_user_appts_v1') || '[]');
      const cloudAppts = (appts || []).filter(a => String(a.client_ref).startsWith('user-appt-')).map(a => ({
        id: a.client_ref, hospital: a.hospital || '', clinic: a.clinic || '', doctor: a.doctor || '',
        date: a.appointment_date || '', time: a.appointment_time || '', owner: a.owner_key || 'me',
        ownerLabel: a.owner_label || '', escortNeeded: false, escortName: '',
        isPast: ['past','attended','cancelled'].includes(a.status), createdAt: Date.parse(a.created_at || '') || Date.now()
      }));
      const apptMap = new Map(localAppts.map(a => [String(a.id), a]));
      cloudAppts.forEach(a => apptMap.set(String(a.id), { ...(apptMap.get(String(a.id)) || {}), ...a }));
      localStorage.setItem('sehatna_user_appts_v1', JSON.stringify(Array.from(apptMap.values())));

      const localMeds = JSON.parse(localStorage.getItem('sehatna_user_meds_v1') || '[]');
      const cloudMeds = (meds || []).map(m => ({
        id: m.client_ref, name: m.name, dose: m.dose, type: m.medication_type, method: m.method,
        instructions: m.instructions, duration: m.duration, owner: m.owner_key, frequency: m.frequency,
        frequencyLabel: m.frequency_label, times: m.times || [], firstDose: m.first_dose || '', createdAt: Date.parse(m.created_at || '') || Date.now()
      }));
      const medMap = new Map(localMeds.map(m => [String(m.id), m]));
      cloudMeds.forEach(m => medMap.set(String(m.id), { ...(medMap.get(String(m.id)) || {}), ...m }));
      localStorage.setItem('sehatna_user_meds_v1', JSON.stringify(Array.from(medMap.values())));

      const attended = JSON.parse(localStorage.getItem('sehatna_attended_appts_v1') || '{}');
      const afterStore = JSON.parse(localStorage.getItem('sehatna_after_appointment_v1') || '{}');
      (appts || []).forEach(a => {
        if (a.status === 'attended' && a.attended_at) attended[a.client_ref] = { attendedAt: Date.parse(a.attended_at), afterId: a.client_ref };
        if (a.after_details && Object.keys(a.after_details).length) afterStore[a.client_ref] = a.after_details;
      });
      localStorage.setItem('sehatna_attended_appts_v1', JSON.stringify(attended));
      localStorage.setItem('sehatna_after_appointment_v1', JSON.stringify(afterStore));
      return true;
    },
    async createFamilyMember(member) {
      const user = await this.requireUser();
      const { error } = await client.from('family_members').insert({
        user_id: user.id, display_name: String(member.displayName || '').slice(0,120),
        relation: String(member.relation || '').slice(0,80),
        chronic_conditions: Array.isArray(member.chronicConditions) ? member.chronicConditions.map(x => String(x).slice(0,120)).slice(0,30) : []
      });
      if (error) throw error;
      return { saved: true };
    }
  };
  window.sehatnaCloud = cloud;
  window.sehatna = { api: {
    appointments: { saveAfterDetails: (id, data) => cloud.saveAfterDetails(id, data) },
    family: { create: member => cloud.createFamilyMember(member) }
  }};

  let signupMode = false;
  function setAuthMode(isSignup) {
    signupMode = isSignup;
    const title = document.querySelector('#loginViewWrap .login-form-title');
    const sub = document.querySelector('#loginViewWrap .login-form-sub');
    const submitText = document.querySelector('#loginSubmitBtn .submit-text');
    const toggle = document.getElementById('toggleSignupBtn');
    const hint = document.getElementById('authModeHint');
    if (title) title.textContent = isSignup ? 'إنشاء حساب صحتنا' : 'مرحباً بعودتك';
    if (sub) sub.textContent = isSignup ? 'أنشئي حسابًا ببريدك الإلكتروني' : 'سجّلي دخولك للوصول إلى ملفك الصحي';
    if (submitText) submitText.textContent = isSignup ? 'إنشاء الحساب' : 'تسجيل الدخول';
    if (toggle) toggle.textContent = isSignup ? 'لديك حساب؟ تسجيل الدخول' : 'إنشاء حساب جديد';
    if (hint) hint.textContent = isSignup ? 'استخدمي بريدًا إلكترونيًا يمكنك الوصول إليه لتأكيد الحساب.' : 'سجّلي الدخول ببريدك الإلكتروني وكلمة المرور.';
  }
  async function submitAuth() {
    const emailEl = document.getElementById('loginUsername');
    const passEl = document.getElementById('loginPassword');
    const email = (emailEl?.value || '').trim().toLowerCase();
    const password = passEl?.value || '';
    const btn = document.getElementById('loginSubmitBtn');
    const label = btn?.querySelector('.submit-text');
    if (!/^\S+@\S+\.\S+$/.test(email)) { toast('أدخلي بريدًا إلكترونيًا صحيحًا.'); emailEl?.focus(); return; }
    if (password.length < 8) { toast('كلمة المرور يجب أن تكون 8 أحرف على الأقل.'); passEl?.focus(); return; }
    if (btn) btn.disabled = true;
    if (label) label.textContent = signupMode ? 'جاري إنشاء الحساب...' : 'جاري تسجيل الدخول...';
    try {
      const result = signupMode
        ? await client.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } })
        : await client.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (signupMode && !result.data.session) {
        toast('تم إنشاء الحساب. افتحي بريدك وأكّدي الحساب، ثم سجّلي الدخول.');
        setAuthMode(false);
      } else {
        currentUser = result.data.user || result.data.session?.user || currentUser;
        if (currentUser) {
          activateLocalScope(currentUser.id);
          try { await cloud.hydrateLocalData(); } catch (hydrateError) { console.error('Cloud hydration failed:', hydrateError); }
          try { sessionStorage.setItem('sehatuna_cloud_hydrated_uid', currentUser.id); } catch (_) {}
          toast(signupMode ? 'تم إنشاء الحساب وتسجيل الدخول.' : 'تم تسجيل الدخول بنجاح.');
          location.reload();
          return;
        }
        hideLogin();
      }
      if (passEl) passEl.value = '';
    } catch (e) {
      toast(authMessage(e));
    } finally {
      if (btn) btn.disabled = false;
      if (label) label.textContent = signupMode ? 'إنشاء الحساب' : 'تسجيل الدخول';
    }
  }

  function showPasswordRecovery() {
    const wrap = document.createElement('div');
    wrap.id = 'sehatunaPasswordRecovery';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:20000;background:#0008;display:grid;place-items:center;padding:18px;';
    wrap.innerHTML = `<form style="background:#fff;border-radius:18px;padding:22px;width:min(380px,100%);display:grid;gap:12px;color:#2b2431" dir="rtl"><h2 style="margin:0;font-size:18px">تعيين كلمة مرور جديدة</h2><label>كلمة المرور الجديدة<input id="newRecoveryPassword" type="password" minlength="8" autocomplete="new-password" required style="display:block;width:100%;padding:12px;border:1px solid #ddd;border-radius:10px;margin-top:6px"></label><label>تأكيد كلمة المرور<input id="confirmRecoveryPassword" type="password" minlength="8" autocomplete="new-password" required style="display:block;width:100%;padding:12px;border:1px solid #ddd;border-radius:10px;margin-top:6px"></label><button type="submit" style="padding:12px;border:0;border-radius:10px;background:#70518F;color:white;font-weight:700">حفظ كلمة المرور</button><p id="recoveryError" style="margin:0;color:#a33;font-size:12px"></p></form>`;
    document.body.appendChild(wrap);
    const form = wrap.querySelector('form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const p1 = wrap.querySelector('#newRecoveryPassword').value;
      const p2 = wrap.querySelector('#confirmRecoveryPassword').value;
      const errorEl = wrap.querySelector('#recoveryError');
      if (p1.length < 8 || p1 !== p2) { errorEl.textContent = 'تأكدي من تطابق كلمتي المرور وأنهما 8 أحرف على الأقل.'; return; }
      const button = form.querySelector('button[type="submit"]'); button.disabled = true; button.textContent = 'جارٍ الحفظ...';
      const { error } = await client.auth.updateUser({ password: p1 });
      if (error) { errorEl.textContent = authMessage(error); button.disabled = false; button.textContent = 'حفظ كلمة المرور'; return; }
      try { history.replaceState({}, document.title, location.pathname); } catch (_) {}
      wrap.remove(); toast('تم تحديث كلمة المرور.');
    });
  }

  function wireAuth() {
    const form = document.getElementById('loginForm');
    if (form) form.onsubmit = (e) => { e.preventDefault(); submitAuth(); return false; };
    document.getElementById('toggleSignupBtn')?.addEventListener('click', () => setAuthMode(!signupMode));
    document.getElementById('resetPasswordBtn')?.addEventListener('click', async () => {
      const email = (document.getElementById('loginUsername')?.value || '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) { toast('اكتبي بريدك الإلكتروني أولًا في خانة البريد.'); return; }
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      toast(error ? authMessage(error) : 'إذا كان البريد مسجّلًا، ستصلك رسالة لإعادة تعيين كلمة المرور.');
    });
  }

  async function initAuth() {
    wireAuth();
    showLogin();
    try {
      let { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (!data.session) {
        // Demo access uses a verified anonymous Supabase identity; no email/password.
        const anonymous = await client.auth.signInAnonymously();
        if (anonymous.error) throw anonymous.error;
        data = { session: anonymous.data.session };
      }
      currentUser = data.session?.user || null;
      if (currentUser) {
        if (currentUser.is_anonymous) {
          // Preserve demo profile and data in this browser; don't migrate it to a generated UID.
          hideLogin();
        } else {
          const previousUid = rawGet.call(localStorage, 'sehatuna_last_local_scope');
          activateLocalScope(currentUser.id);
          const hydratedUid = (() => { try { return sessionStorage.getItem('sehatuna_cloud_hydrated_uid'); } catch (_) { return null; } })();
          if (previousUid && previousUid !== currentUser.id) {
            try { sessionStorage.removeItem('sehatuna_cloud_hydrated_uid'); } catch (_) {}
            await cloud.hydrateLocalData();
            try { sessionStorage.setItem('sehatuna_cloud_hydrated_uid', currentUser.id); } catch (_) {}
            location.reload();
            return;
          }
          if (hydratedUid !== currentUser.id) {
            try { await cloud.hydrateLocalData(); } catch (hydrateError) { console.error('Cloud hydration failed:', hydrateError); }
            try { sessionStorage.setItem('sehatuna_cloud_hydrated_uid', currentUser.id); } catch (_) {}
            location.reload();
            return;
          }
          hideLogin();
        }
      }
    } catch (e) {
      console.error('Supabase auth initialization failed:', e);
      if (/anonymous|disabled|not enabled/i.test(e?.message || '')) {
        toast('فعّلي Anonymous Sign-Ins من إعدادات Supabase Auth لتشغيل وضع العرض التجريبي.');
      } else {
        toast('تعذّر تجهيز جلسة العرض التجريبي. تحققي من إعدادات Supabase والإنترنت.');
      }
      showLogin();
    }
    if (new URLSearchParams(location.hash.replace(/^#/, '')).get('type') === 'recovery') {
      setTimeout(showPasswordRecovery, 250);
    }
    client.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      if (nextUser && (!currentUser || nextUser.id !== currentUser.id)) {
        currentUser = nextUser;
        if (!nextUser.is_anonymous) { activateLocalScope(currentUser.id); location.reload(); }
        else { hideLogin(); }
      } else if (!nextUser && currentUser) {
        currentUser = null;
        DATA_KEYS.forEach(k => rawRemove.call(localStorage, k));
        try { sessionStorage.removeItem('sehatna_logged_in'); } catch (_) {}
        showLogin();
      }
    });
  }

  window.logoutAccount = async function () {
    if (!confirm('هل تريدين تسجيل الخروج من حسابك؟')) return;
    const { error } = await client.auth.signOut();
    if (error) { toast(authMessage(error)); return; }
    currentUser = null;
    DATA_KEYS.forEach(k => rawRemove.call(localStorage, k));
    try { sessionStorage.removeItem('sehatna_logged_in'); sessionStorage.removeItem('sehatuna_cloud_hydrated_uid'); } catch (_) {}
    location.reload();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAuth, { once: true });
  else initAuth();
})();
