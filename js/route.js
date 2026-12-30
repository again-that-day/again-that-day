/* 누구의 시점으로 진행 중인지 기억한다. 한 루트가 시작되면 끝날 때까지 시점을 바꿀 수 없다. */
(() => {
  let now = VN.store.read('route', null);
  const known = id => VN.config.characters.some(c => c.id === id);
  if (!known(now)) now = null;

  // 장면마다 고른 답을 따로 기억한다. 예: VN.choices.get('wooyoung-01', 'reply')
  VN.choices = {
    get: (scene, key) => VN.store.read('choices', {})[scene]?.[key] ?? null,
    set(scene, key, value) {
      const all = VN.store.read('choices', {});
      VN.store.write('choices', { ...all, [scene]: { ...all[scene], [key]: value } });
    },
    clear(scene) { const { [scene]: _, ...rest } = VN.store.read('choices', {}); VN.store.write('choices', rest); },
  };

  VN.route = {
    get: () => now,
    character: () => VN.config.characters.find(c => c.id === now) ?? null,
    start(id) {
      if (now || !known(id)) return false;
      now = id; VN.store.write('route', id);
      return true;
    },
    end() { now = null; VN.store.write('route', null); },
  };
})();
