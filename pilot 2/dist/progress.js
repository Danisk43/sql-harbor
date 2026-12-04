export const PREVIEW_KEY = 'sqlgames.creator.preview.v1';

export function progressKey(game) {
  return 'sqlgames.' + game.id + '.v1';
}

export function readProgress(game) {
  const raw = localStorage.getItem(progressKey(game));
  const data = raw ? JSON.parse(raw) : {};
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  return {
    currentLevel: data.currentLevel,
    ...Object.fromEntries(['drafts', 'hints', 'answers', 'solved'].map(key => {
      const map = data[key];
      return [key, map && typeof map === 'object' && !Array.isArray(map) ? map : {}];
    }))
  };
}

export function resumeLevel(game, progress) {
  const current = game.levels.find(level => level.id === progress.currentLevel);
  if (current && !progress.solved?.[current.id]) return current.id;
  return game.levels.find(level => !progress.solved?.[level.id])?.id ?? current?.id ?? game.levels[0].id;
}

export function playUrl(game, level) {
  const params = new URLSearchParams({ game: game.id });
  if (level) params.set('level', String(level));
  if (game.isCloud) params.set('source', 'community');
  return './play.html?' + params;
}
