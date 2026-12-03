// Universal empty skeleton template + example exporter for SQLGames.
export const DEFAULT_LIGHT_THEME = { dark: false, sea: '#173b3e', ochre: '#efbd73', red: '#a23f26', paper: '#f5f1e7' };
export const DEFAULT_DARK_THEME = { dark: true, sea: '#2c4a6b', ochre: '#e5b869', red: '#fb7185', paper: '#141926' };

export function buildGameTemplate() {
  return {
    _instructions: [
      '1. Set a unique "id" (lowercase letters, numbers, hyphens), "title", "tagline", and "badge".',
      '2. Set "heroImage" to "./games/default-banner.svg", a web image URL, or leave it empty to pick during upload.',
      '3. Set "theme" using one of the two presets ("light" or "dark" below), or specify your own hex colors.',
      '4. Add chapters in "chapters" (sequential integer ids starting at 1; every chapter must have at least one level).',
      '5. Add levels in "levels" with contiguous integer ids (1, 2, ...). Shared fields: id, chapter, mode ("choice", "sql", or "mutation"), skill, title, prompt, starterSql, blocks, tables, hints, success (optional: setupSql, solutionSql).',
      '6. Table rules (SQLite 3.49.1): each table needs name, columns, types (defaults to "TEXT"), nullable (boolean[], defaults to false), rows. Column 0 is always PRIMARY KEY (unique, non-null). Empty tables: [] is valid for CREATE TABLE levels.',
      '7. Mode fields: "choice" needs question, choices ([{value, label}]), answer, feedback. "sql" needs expectedColumns, expectedRows, ordered. "mutation" needs allowMutation: true, verifySql, expectedColumns, expectedRows, ordered (or expectedPlanIncludes for EXPLAIN QUERY PLAN).',
      '8. Save this file and click "Upload game (.json)" on SQLGames. Remove _instructions and _themePresets if desired.'
    ],
    _themePresets: {
      light: { ...DEFAULT_LIGHT_THEME },
      dark: { ...DEFAULT_DARK_THEME }
    },
    id: '',
    title: '',
    tagline: '',
    badge: '',
    heroImage: './games/default-banner.svg',
    heroAlt: '',
    theme: { ...DEFAULT_LIGHT_THEME },
    chapters: [
      { id: 1, title: '' }
    ],
    levels: [
      {
        id: 1,
        chapter: 1,
        mode: 'choice',
        skill: '',
        title: '',
        prompt: '',
        starterSql: '',
        setupSql: '',
        solutionSql: '',
        blocks: [],
        tables: [
          {
            name: '',
            columns: [],
            types: [],
            nullable: [],
            rows: []
          }
        ],
        hints: [],
        question: '',
        choices: [
          { value: '', label: '' }
        ],
        answer: '',
        feedback: {},
        success: ''
      },
      {
        id: 2,
        chapter: 1,
        mode: 'sql',
        skill: '',
        title: '',
        prompt: '',
        starterSql: '',
        setupSql: '',
        solutionSql: '',
        blocks: [],
        tables: [
          {
            name: '',
            columns: [],
            types: [],
            nullable: [],
            rows: []
          }
        ],
        hints: [],
        expectedColumns: [],
        expectedRows: [],
        ordered: false,
        success: ''
      },
      {
        id: 3,
        chapter: 1,
        mode: 'mutation',
        allowMutation: true,
        skill: '',
        title: '',
        prompt: '',
        starterSql: '',
        setupSql: '',
        solutionSql: '',
        blocks: [],
        tables: [
          {
            name: '',
            columns: [],
            types: [],
            nullable: [],
            rows: []
          }
        ],
        hints: [],
        verifySql: '',
        expectedColumns: [],
        expectedRows: [],
        ordered: false,
        success: ''
      }
    ]
  };
}

export function buildExamplePack(pack) {
  const baseTheme = pack.theme?.dark ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME;
  return {
    _note: 'Example pack exported from ' + pack.title + '. Already uses a remix id ("' + pack.id + '-remix"); customize metadata or remove _note before uploading.',
    id: pack.id + '-remix',
    title: pack.title + ' (Example)',
    tagline: pack.tagline,
    badge: pack.badge,
    heroImage: pack.heroImage || './games/default-banner.svg',
    heroAlt: pack.heroAlt || (pack.title + ' banner'),
    theme: { ...baseTheme, ...pack.theme, dark: Boolean(pack.theme?.dark) },
    chapters: pack.chapters,
    levels: (pack.levels || []).map(lvl => ({
      ...lvl,
      setupSql: lvl.setupSql || '',
      solutionSql: lvl.solutionSql || '',
      tables: (lvl.tables || []).map(tbl => ({
        name: tbl.name,
        columns: tbl.columns,
        types: tbl.types || tbl.columns.map(() => 'TEXT'),
        nullable: tbl.nullable || tbl.columns.map(() => false),
        rows: tbl.rows
      }))
    }))
  };
}
