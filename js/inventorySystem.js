const InventorySystem = (() => {
  const MAX_SLOTS = 20;

  /** actionId → ürün (mağaza butonlarıyla eşleşir) */
  const PRODUCTS = {
    buy_suit: {
      id: 'suit',
      name: 'Takım Elbise',
      icon: '👔',
      price: 150,
      desc: 'İş ve özel günler için şık takım elbise.',
      unique: true,
    },
    buy_casual: {
      id: 'casual_outfit',
      name: 'Günlük Kıyafet',
      icon: '👕',
      price: 60,
      desc: 'Rahat günlük kombin — ev ve sokak için.',
      unique: true,
    },
    buy_groceries: {
      id: 'groceries',
      name: 'Market Paketi',
      icon: '🛒',
      price: 40,
      desc: 'Temel gıda ve içecekler — buzdolabını doldurur.',
      stackable: true,
    },
    haircut: {
      id: 'barber_visit',
      name: 'Berber Bakımı',
      icon: '✂',
      price: 30,
      desc: 'Taze traş ve saç bakımı.',
      stackable: true,
    },
    buy_phone: {
      id: 'backup_phone',
      name: 'Yedek Telefon',
      icon: '📱',
      price: 199,
      desc: 'Basit ikinci hat — arama ve mesaj için.',
      unique: true,
    },
    buy_smartphone: {
      id: 'smartphone',
      name: 'Akıllı Telefon',
      icon: '📲',
      price: 449,
      desc: 'Güçlü kamera ve uygulamalar — her şeyi kaydedebilirsin.',
      unique: true,
    },
    buy_mini_camera: {
      id: 'mini_camera',
      name: 'Mini Kamera',
      icon: '📷',
      price: 279,
      desc: 'Cep boyu HD kayıt — gizli çekim için ideal.',
      unique: true,
    },
    buy_hidden_cam: {
      id: 'hidden_cam_kit',
      name: 'Gizli Kamera Seti',
      icon: '🎥',
      price: 189,
      desc: 'Ev içi montaj için küçük kameralar ve kayıt kutusu.',
      unique: true,
      onBuy: () => GameState.setFlag('ownsSpyCam', true),
    },
    buy_voice_recorder: {
      id: 'voice_recorder',
      name: 'Ses Kayıt Cihazı',
      icon: '🎙',
      price: 89,
      desc: 'Uzun süreli ses kaydı — cebinde taşınır.',
      unique: true,
    },
    buy_power_bank: {
      id: 'power_bank',
      name: 'Taşınabilir Şarj',
      icon: '🔋',
      price: 45,
      desc: 'Telefon ve kamera için yedek güç.',
      stackable: true,
    },
  };

  const getInventory = () => GameState.get('inventory') || [];

  const setInventory = (inv) => {
    GameState.set('inventory', inv);
  };

  const hasItem = (itemId) => getInventory().some((i) => i && i.id === itemId);

  const countFilled = () => getInventory().filter(Boolean).length;

  const findProduct = (actionId) => PRODUCTS[actionId] || null;

  const isShopAction = (actionId) => !!PRODUCTS[actionId];

  const addItem = (product) => {
    const inv = getInventory().slice();
    if (inv.length >= MAX_SLOTS) return false;

    inv.push({
      id: product.id,
      name: product.name,
      icon: product.icon,
      desc: product.desc,
      boughtAt: GameState.get('time.day'),
    });
    setInventory(inv);
    return true;
  };

  const purchase = (actionId) => {
    const product = findProduct(actionId);
    if (!product) return { ok: false, reason: 'unknown' };

    if (product.unique && hasItem(product.id)) {
      return { ok: false, reason: 'owned', product };
    }

    if (countFilled() >= MAX_SLOTS) {
      return { ok: false, reason: 'full', product };
    }

    const money = GameState.get('money');
    if (money < product.price) {
      return { ok: false, reason: 'money', product, need: product.price };
    }

    GameState.addMoney(-product.price);
    if (!addItem(product)) {
      GameState.addMoney(product.price);
      return { ok: false, reason: 'full', product };
    }

    if (product.onBuy) product.onBuy();
    EventBus.emit('inventoryChanged', { actionId, item: product });

    return { ok: true, product };
  };

  const purchaseMessage = (result) => {
    if (result.ok) {
      return {
        title: 'Satın alındı',
        text: `${result.product.name} envanterine eklendi. ($${result.product.price})`,
      };
    }
    const p = result.product;
    switch (result.reason) {
      case 'money':
        return { title: 'Yetersiz para', text: `$${p?.price || 0} gerekiyor. Bakiyen: $${GameState.get('money')}.` };
      case 'full':
        return { title: 'Envanter dolu', text: 'En fazla 20 eşya taşıyabilirsin.' };
      case 'owned':
        return { title: 'Zaten var', text: `${p?.name || 'Bu ürün'} zaten envanterinde.` };
      default:
        return { title: 'Alınamadı', text: 'Bu ürün satılmıyor.' };
    }
  };

  return {
    MAX_SLOTS,
    PRODUCTS,
    getInventory,
    hasItem,
    findProduct,
    isShopAction,
    purchase,
    purchaseMessage,
  };
})();
