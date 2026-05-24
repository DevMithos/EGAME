const ActionRouter = (() => {
  const resolve = (actionId, actionDef) => {
    if (actionDef?.onClick) {
      actionDef.onClick();
      return true;
    }
    if (typeof WifePovEngine !== 'undefined' && WifePovEngine.handleAction(actionId)) return true;
    if (Story.handleAction(actionId)) return true;
    if (CuckQuestEngine.handleAction(actionId)) return true;
    if (typeof AlphaQuestEngine !== 'undefined' && AlphaQuestEngine.handleAction(actionId)) return true;
    if (typeof SissyQuestEngine !== 'undefined' && SissyQuestEngine.handleAction(actionId)) return true;
    if (VoyeurEngine.handleAction(actionId)) return true;
    if (typeof IntimacyEngine !== 'undefined' && IntimacyEngine.handleAction(actionId)) return true;
    if (typeof NtrEngine !== 'undefined' && NtrEngine.handleAction(actionId)) return true;
    if (EventEngine.handleAction(actionId)) return true;
    if (RoomActions.handle(actionId, actionDef)) return true;
    return false;
  };

  return { resolve };
})();
