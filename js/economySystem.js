/**
 * Para ekosistemi — maaş, günlük gider, düşük bakiye uyarısı.
 */
const EconomySystem = (() => {
  const WORK_PAY = 100;
  const DAILY_LIVING_COST = 25;
  const STARTING_CASH_AFTER_DAY1 = 250;

  const canAfford = (price) => GameState.get('money') >= price;

  const pay = (amount, reason) => {
    if (amount <= 0) return true;
    if (!canAfford(amount)) {
      UIRenderer.notify('Yetersiz para', `$${amount} gerekiyor. Bakiye: $${GameState.get('money')}.`);
      return false;
    }
    GameState.addMoney(-amount);
    if (reason) UIRenderer.notify('Harcama', `${reason} (−$${amount})`);
    return true;
  };

  const earn = (amount, reason) => {
    if (amount <= 0) return;
    GameState.addMoney(amount);
    if (reason) UIRenderer.notify('Kazanç', `${reason} (+$${amount})`);
    UIRenderer.updateHUD();
  };

  const onNewDay = () => {
    if (!GameState.getFlag('day1Done')) return;
    if (GameState.get('money') >= DAILY_LIVING_COST) {
      GameState.addMoney(-DAILY_LIVING_COST);
      UIRenderer.notify('Günlük giderler', `Ev ve faturalar −$${DAILY_LIVING_COST}`);
    }
  };

  const grantDay1Bonus = () => {
    if (GameState.getFlag('economy_day1_bonus')) return;
    GameState.setFlag('economy_day1_bonus', true);
    earn(STARTING_CASH_AFTER_DAY1, 'Maaş avansı yattı');
  };

  EventBus.on('newDay', onNewDay);

  return { WORK_PAY, DAILY_LIVING_COST, canAfford, pay, earn, grantDay1Bonus };
})();
