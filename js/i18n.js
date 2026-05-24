/** Türkçe arayüz — ileride en.js ile değiştirilebilir */
const I18N = (() => {
  const DAYS = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
  const ROUTES = { alpha: 'Alfa', cuck: 'Boyun Eğen', sissy: 'Sissy' };

  const ui = {
    whereTo: 'NEREYE?',
    back: 'GERİ',
    continue: 'Devam',
    storyInProgress: 'Hikâye devam ediyor',
    finishChapter: 'Önce mevcut bölümü bitirin.',
    wifeHere: (name, place) => `${name} burada: ${place}`,
    nothingHappens: 'Bir şey olmuyor',
    notAvailable: 'Bu seçenek henüz kullanılamıyor.',
    timePassed: 'Zaman geçti',
    minutes: (n) => `+${n} dakika`,
    saved: 'Kaydedildi',
    saveOk: 'İlerleme tarayıcıya kaydedildi ve JSON indirildi.',
    error: 'Hata',
    saveFail: 'Kaydedilemedi.',
    loadFail: 'Geçersiz kayıt dosyası.',
    loadOk: 'Kayıt dosyası yüklendi.',
    readFail: 'Dosya okunamadı.',
    restartConfirm: 'Oyunu yeniden başlatmak istiyor musunuz? Tüm ilerleme silinecek.',
    exhausted: 'Tükendin',
    exhaustedWake: 'Enerjin bitti. Kendiliğinden uyuyakaldın.',
  };

  return { DAYS, ROUTES, ui, t: (k) => ui[k] };
})();
