/* ============================================================================
   DUNGEONEERS COMPANION — App Logic
   Built from the Dungeoneers Core Rulebook: character creation, HP/Focus/
   Armor/AP tracking, damage charts, skills, inventory, and GM encounter
   building tools.
   ============================================================================ */

/* ---------------------------- Storage layer ---------------------------- */
/* Safe storage: some Android file viewers open HTML with localStorage blocked
   entirely. Fall back to in-memory storage so the app still runs, and warn
   the user that nothing will persist. */
const LS = (function(){
  try{
    const t = '__dg_test__';
    window.localStorage.setItem(t, '1');
    window.localStorage.removeItem(t);
    return window.localStorage;
  }catch(e){
    const mem = {};
    return {
      volatile: true,
      getItem: k => (k in mem ? mem[k] : null),
      setItem: (k, v) => { mem[k] = String(v); },
      removeItem: k => { delete mem[k]; }
    };
  }
})();

const Store = {
  CKEY: 'dg_characters_v1',
  EKEY: 'dg_encounters_v1',
  loadChars(){
    try{
      const chars = JSON.parse(LS.getItem(this.CKEY)) || [];
      // Migrate characters saved by older versions of the app
      chars.forEach(c=>{
        if(!c.backgroundChoices) c.backgroundChoices = [];
        if(!c.ancestryConfig) c.ancestryConfig = {};
        if(!c.companions) c.companions = [];
        if(typeof c.reputation !== 'number'){
          const repFloor = {'D (Bronze)':0,'C (Silver)':10,'B (Gold)':20,'A (Platinum)':30,'S (Diamond)':40};
          c.reputation = repFloor[c.rank] || 0;
        }
        (c.skills||[]).forEach(s=>{
          if(!s.ranks){
            if(s.rankUp){
              const def = s.refId && (typeof SKILLS_DB!=='undefined') ? SKILLS_DB.find(d=>d.id===s.refId) : null;
              s.ranks = [ (def && def.rankUps && def.rankUps[0]) ? def.rankUps[0].id : 'custom' ];
            } else {
              s.ranks = [];
            }
            delete s.rankUp;
          }
        });
      });
      return chars;
    }catch(e){ return []; }
  },
  saveChars(list){ LS.setItem(this.CKEY, JSON.stringify(list)); },
  loadEncounters(){
    try{
      const encs = JSON.parse(LS.getItem(this.EKEY)) || [];
      // Migrate encounters saved by older versions of the app
      encs.forEach(e=> (e.monsters||[]).forEach(m=>{
        if(typeof m.armorCurrent!=='number') m.armorCurrent = m.armor||0;
        if(typeof m.evasionCurrent!=='number') m.evasionCurrent = m.evasion||0;
      }));
      return encs;
    }catch(e){ return []; }
  },
  saveEncounters(list){ LS.setItem(this.EKEY, JSON.stringify(list)); }
};

function uid(prefix){ return prefix + '_' + Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4); }
function clamp(n, lo, hi){ return Math.max(lo, Math.min(hi, n)); }
function esc(s){ return (s ?? '').toString().replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function toast(msg){
  const wrap = document.getElementById('toast-wrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; el.style.transition='opacity .3s'; setTimeout(()=>el.remove(), 300); }, 2400);
}

function openModal(html){
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-backdrop').classList.add('active');
}
function closeModal(){
  document.getElementById('modal-backdrop').classList.remove('active');
  document.getElementById('modal-content').innerHTML = '';
}
/* Close only when BOTH the press and release happen on the backdrop itself.
   A plain 'click' handler fires when you mousedown inside the modal and
   mouseup on the backdrop — which is exactly what highlighting text does —
   so track where the press started. */
let _modalPressOnBackdrop = false;
document.getElementById('modal-backdrop').addEventListener('mousedown', (e)=>{
  _modalPressOnBackdrop = (e.target.id === 'modal-backdrop');
});
document.getElementById('modal-backdrop').addEventListener('mouseup', (e)=>{
  if(_modalPressOnBackdrop && e.target.id === 'modal-backdrop') closeModal();
  _modalPressOnBackdrop = false;
});

/* ---------------------------- Navigation ---------------------------- */
const Nav = {
  current: 'home',
  go(view){
    this.current = view;
    document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
    document.getElementById('view-' + view).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
    const map = {home:0, characters:1, encounters:2, reference:3, 'character-edit':1, 'encounter-edit':2};
    const btns = document.querySelectorAll('.nav-btn');
    if(map[view] !== undefined) btns[map[view]].classList.add('active');
    window.scrollTo(0,0);
    if(view==='home') Home.render();
    if(view==='characters') Characters.renderList();
    if(view==='encounters') Encounters.renderList();
    if(view==='reference') Reference.render();
  }
};
document.querySelectorAll('.nav-btn[data-nav]').forEach(btn=>{
  btn.addEventListener('click', ()=> Nav.go(btn.dataset.nav));
});

/* ---------------------------- Rules constants ---------------------------- */
const RULES = {
  baseStat: 10,
  statPointsAtCreation: 15,
  statCap: 18,
  talentBase: 10,
  talentPointsAtCreation: 3,
  talentCap: 18,
  skillPointsAtCreation: 5,
  startingGold: 600,
  goldPerLevelAbove1: 100,
  apMaxDefault: 3,
  talents: ['Might','Agility','Mind','Resolve','Social','Arcane','Survival','Craft'],
  talentDesc: {
    Might: 'Melee prowess, lifting, breaking, overall muscular athletics',
    Agility: 'Stealth, acrobatics, finesse, and general body control',
    Mind: 'Investigation, perception, puzzle-solving, recalling information, mental capability',
    Resolve: 'Resisting negative emotion, overcoming odds, willpower',
    Social: 'Diplomacy, intimidation, bluffing, bargaining, and social interaction',
    Arcane: 'Understanding magic, rituals, and the Aether',
    Survival: 'Tracking, foraging, navigation, and surviving in the wilderness',
    Craft: 'Repair, crafting, tinkering, lock-picking, and gadget-making'
  },
  gearSlots: ['Main Hand','Off Hand','Armor','Consumable 1','Consumable 2','Consumable 3','Tool Kit','Trinket'],
  damageTypes: ['Piercing','Bludgeoning','Slashing','Fire','Magic','Frost','Electric','Nature','Poison','Necrotic','Holy','Psychic','Sonic','Force'],
  ranks: [
    {rank:'D (Bronze)', rep:'0–9', level:'1 (0–4) – 2 (5–9)', gold:'100 GP'},
    {rank:'C (Silver)', rep:'10–19', level:'3 (10–14) – 4 (15–19)', gold:'200 GP'},
    {rank:'B (Gold)', rep:'20–29', level:'5 (20–24) – 6 (25–29)', gold:'400 GP'},
    {rank:'A (Platinum)', rep:'30–39', level:'7 (30–34) – 8 (35–39)', gold:'800 GP'},
    {rank:'S (Diamond)', rep:'40+', level:'9 (40–44) – 10 (45+)', gold:'1600 GP'}
  ],
  difficulty: [
    {name:'Trivial', mult:4},
    {name:'Easy', mult:6},
    {name:'Medium', mult:9},
    {name:'Hard', mult:12},
    {name:'Difficult', mult:15}
  ],
  roles: {
    Bruiser: {desc:'High HP, strong melee attacks, gets in the face of the party as an obstacle.', stats:'≈ half Group HP pool, +1–2 damage bonus', abilities:'Push, pull, or move players. Taunt players or protect allies, damage reduction.'},
    Striker: {desc:'High attack and bonus damage, low health. Evasive and moves in and out of battle.', stats:'HP = Difficulty modifier, 16+ Attack, 2+ Evasion', abilities:'Abilities with 2+ bonus damage, escape abilities, AoE, multi-target attacks.'},
    Support: {desc:'Buffs allies, heals, and disrupts the party.', stats:'HP = 3 × Party Size, high-rank talents, 1–2 Evasion, uses Focus', abilities:'Focus to heal allies, create impervious bubbles or walls, area hazards, or add bonus damage/armor to allies.'},
    Leader: {desc:'Summons allies and avoids direct combat.', stats:'HP = Difficulty modifier +2, 14+ Vitality & Attack, Might/Mind/Social talents, Armor = Party size', abilities:'Use Focus to summon weak minions, auras to buff allies, bonus damage if summons die.'},
    Elite: {desc:'Mix of multiple roles, more powerful than normal enemies.', stats:'HP = 1.5× selected role HP, 16+ two or more stats, one or more high talents to fit role', abilities:'Combine role abilities.'},
    Horde: {desc:'Weak individuals that can all act as a single unit.', stats:'HP = Horde size (cap around group HP pool), 16+ Attack, high Might or Mind', abilities:'Create an individual unit by sacrificing HP, move through player spaces, grab players and prevent movement, mix other roles.'},
    Minion: {desc:'Weakling meant to be used for mundane tasks or as an annoyance.', stats:'1 HP, no significant stats or talents', abilities:'Explode on death, slow players down by latching on, block paths, weak magic or attacks.'},
    Boss: {desc:'A centerpiece encounter with phases, a domain, or unique mechanics. Usually fought alone or with summoned support.', stats:'High HP and Armor, multiple high stats, phase-based abilities', abilities:'Phase changes, battlefield control, summons, once-per-scene ultimates.'}
  }
};

/* ---------------------------- Derived calculations ---------------------------- */
function calcHPMax(vitality){ return Math.ceil(vitality/2); }
function calcEvasionMax(dexterity){
  let e = 0;
  if(dexterity >= 14) e++;
  if(dexterity >= 16) e++;
  if(dexterity >= 18) e++;
  return e;
}
function damageBreakpoints(attack){
  // Roll <= attack-8 -> 3 dmg ; <= attack-4 -> 2 dmg ; <= attack -> 1 dmg
  const t3 = Math.max(2, attack - 8);
  const t2 = Math.max(2, attack - 4);
  const t1 = attack;
  return {t3, t2, t1};
}
function statPointsRemaining(stats){
  const sum = stats.vitality + stats.attack + stats.dexterity + stats.focus;
  return RULES.statPointsAtCreation - (sum - RULES.baseStat*4);
}
/* ----- Reputation → Guild Standing (Bronze 0–9, Silver 10–19, Gold 20–29,
   Platinum 30–39, Diamond 40+). Party level runs 1–10 in steps of 5 rep. ----- */
function repToRank(rep){
  rep = Math.max(0, rep|0);
  if(rep >= 40) return 'S (Diamond)';
  if(rep >= 30) return 'A (Platinum)';
  if(rep >= 20) return 'B (Gold)';
  if(rep >= 10) return 'C (Silver)';
  return 'D (Bronze)';
}
function repToLevel(rep){
  return Math.min(10, Math.floor(Math.max(0, rep|0)/5) + 1);
}

/* Background-aware starting rank for each talent:
   - Designated background Talents start at 15
   - "one other Talent" choices start at 15
   - Aspired Adventurer: chosen Talent 15, all others 13
   - Everything else starts at 10 */
function talentBaseFor(c, talent){
  const bg = (typeof getBackground==='function') ? getBackground(c.background) : null;
  if(!bg) return RULES.talentBase;
  const choices = c.backgroundChoices || [];
  if(bg.aspired) return choices.includes(talent) ? 15 : 13;
  if(bg.fixed.includes(talent) || choices.includes(talent)) return 15;
  return RULES.talentBase;
}
function talentPointsSpentFor(c, talents){
  const t = talents || c.talents;
  let spent = 0;
  RULES.talents.forEach(k=>{ spent += Math.max(0, (t[k]||10) - talentBaseFor(c, k)); });
  return spent;
}

/* Skill points spent: 1 to unlock + 1 per Rank Up taken.
   Ancestry innate skills (granted by your Ancestry) are free.
   Extra ancestry skills bought with points cost 1 like any other. */
function skillPointsSpent(c){
  return c.skills.reduce((a,s)=>{
    const ranks = (s.ranks ? s.ranks.length : (s.rankUp ? 1 : 0));
    if(s.ancestryFree) return a + ranks; // unlock was free, rank ups still cost
    return a + 1 + ranks;
  }, 0);
}

/* ---------------------------- HOME ---------------------------- */
const Home = {
  render(){
    const chars = Store.loadChars();
    const encs = Store.loadEncounters();
    document.getElementById('home-char-count').textContent = chars.length
      ? `${chars.length} adventurer${chars.length>1?'s':''} registered with the guild.`
      : 'No adventurers registered yet.';
    document.getElementById('home-enc-count').textContent = encs.length
      ? `${encs.length} encounter${encs.length>1?'s':''} on the desk.`
      : 'No encounters brewed yet.';
  }
};

/* ---------------------------- CHARACTERS ---------------------------- */
function newCharacter(name){
  return {
    id: uid('char'),
    name: name || 'Unnamed Adventurer',
    ancestry: '', background: '', level: 1, rank: 'D (Bronze)', reputation: 0,
    backgroundChoices: [],   // Talent(s) chosen for the background's "one other Talent" / custom picks
    ancestryConfig: {},      // {arborianPath, faunianCategory, halfBloodA, halfBloodB, halfBloodPickA, halfBloodPickB}
    companions: [],          // Tames, hordes, golems, summons — see the Companions tab
    stats: { vitality:10, attack:10, dexterity:10, focus:10 },
    talents: { Might:10, Agility:10, Mind:10, Resolve:10, Social:10, Arcane:10, Survival:10, Craft:10 },
    statPointsBonus: 0,   // extra stat points from leveling
    talentPointsBonus: 0, // extra talent points from leveling
    skillPointsBonus: 0,  // extra skill points from leveling
    gold: RULES.startingGold,
    talentMarks: 0,
    hpCurrent: calcHPMax(10),
    focusCurrent: 10,
    armorCurrent: 0,
    armorNatural: 0,
    evasionCurrent: calcEvasionMax(10),
    apCurrent: RULES.apMaxDefault,
    apMax: RULES.apMaxDefault,
    skills: [],      // {refId?, name, category, custom:bool, rankUp:bool, notes}
    inventory: [],   // {name, slot, qty, notes}
    faults: '', notes: ''
  };
}

const Characters = {
  activeId: null,
  activeTab: 'identity',

  renderList(){
    const chars = Store.loadChars();
    const wrap = document.getElementById('char-list-wrap');
    if(!chars.length){
      wrap.innerHTML = `<div class="empty-state"><div class="glyph">&#9876;</div>
        <div>No adventurers registered yet.</div>
        <div class="btn-row" style="justify-content:center;margin-top:14px;">
          <button class="btn primary" onclick="Characters.openNew()">+ Register your first Adventurer</button>
        </div></div>`;
      return;
    }
    wrap.innerHTML = `<div class="card-grid">` + chars.map(c=>{
      const hpMax = calcHPMax(c.stats.vitality);
      return `<div class="char-card" onclick="Characters.openEdit('${c.id}')">
        <h3>${esc(c.name)}</h3>
        <div class="meta">${esc(c.ancestry||'Ancestry —')} · ${esc(c.background||'Background —')} · Lvl ${c.level}</div>
        <div class="grid grid-3" style="margin-top:12px; gap:8px;">
          <div class="stat-box" style="padding:8px;"><div class="label">HP</div><div class="value" style="font-size:1.1rem;">${c.hpCurrent}/${hpMax}</div></div>
          <div class="stat-box" style="padding:8px;"><div class="label">Focus</div><div class="value" style="font-size:1.1rem;">${c.focusCurrent}/${c.stats.focus}</div></div>
          <div class="stat-box" style="padding:8px;"><div class="label">AP</div><div class="value" style="font-size:1.1rem;">${c.apCurrent}/${c.apMax}</div></div>
        </div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn small ghost" onclick="event.stopPropagation();Characters.duplicate('${c.id}')">Duplicate</button>
          <button class="btn small danger" onclick="event.stopPropagation();Characters.remove('${c.id}')">Delete</button>
        </div>
      </div>`;
    }).join('') + `</div>`;
  },

  openNew(){
    const chars = Store.loadChars();
    const c = newCharacter('New Adventurer ' + (chars.length+1));
    chars.push(c);
    Store.saveChars(chars);
    this.openEdit(c.id);
  },

  duplicate(id){
    const chars = Store.loadChars();
    const orig = chars.find(c=>c.id===id);
    if(!orig) return;
    const copy = JSON.parse(JSON.stringify(orig));
    copy.id = uid('char');
    copy.name = orig.name + ' (Copy)';
    chars.push(copy);
    Store.saveChars(chars);
    this.renderList();
    toast('Adventurer duplicated.');
  },

  remove(id){
    if(!confirm('Delete this adventurer permanently?')) return;
    let chars = Store.loadChars();
    chars = chars.filter(c=>c.id!==id);
    Store.saveChars(chars);
    this.renderList();
    toast('Adventurer removed from the guild.');
  },

  get(id){ return Store.loadChars().find(c=>c.id===id); },
  update(id, mutator){
    const chars = Store.loadChars();
    const c = chars.find(x=>x.id===id);
    if(!c) return;
    mutator(c);
    Store.saveChars(chars);
  },

  openEdit(id){
    this.activeId = id;
    this.activeTab = 'identity';
    Nav.go('character-edit');
    this.renderEdit();
  },

  renderEdit(){
    const c = this.get(this.activeId);
    const host = document.getElementById('view-character-edit');
    if(!c){ host.innerHTML = '<p>Adventurer not found.</p>'; return; }
    const hpMax = calcHPMax(c.stats.vitality);
    const evMax = calcEvasionMax(c.stats.dexterity);
    const dmg = damageBreakpoints(c.stats.attack);
    const statsRemaining = statPointsRemaining(c.stats) + (c.statPointsBonus||0);
    const talentsSpent = talentPointsSpentFor(c);
    const talentsRemaining = RULES.talentPointsAtCreation + (c.talentPointsBonus||0) - talentsSpent;
    const skillsSpent = skillPointsSpent(c);
    const skillsRemaining = RULES.skillPointsAtCreation + (c.skillPointsBonus||0) - skillsSpent;

    host.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Adventurer Sheet</span>
          <h1 id="char-name-heading">${esc(c.name)}</h1>
          <div class="subtitle">Level ${c.level} · ${esc(c.ancestry||'No ancestry set')} · ${esc(c.background||'No background set')}</div>
        </div>
        <div class="btn-row">
          <button class="btn brass" onclick="Characters.levelUp('${c.id}')">&#9650; Level Up</button>
          <button class="btn ghost" onclick="Nav.go('characters')">&larr; Back to Roster</button>
        </div>
      </div>

      <div class="tabbar">
        ${['identity','stats','skills','companions','inventory','combat'].map(t=>`
          <button class="tabbtn ${this.activeTab===t?'active':''}" onclick="Characters.setTab('${t}')">${{
            identity:'Identity', stats:'Stats &amp; Talents', skills:'Skills', companions:'Companions', inventory:'Inventory', combat:'Combat Tracker'
          }[t]}</button>`).join('')}
      </div>

      <div id="char-tab-content"></div>
    `;
    this.renderTab();
  },

  setTab(t){ this.activeTab = t; this.renderTab(); document.querySelectorAll('.tabbtn').forEach(b=>b.classList.remove('active'));
    const idx = ['identity','stats','skills','companions','inventory','combat'].indexOf(t);
    document.querySelectorAll('.tabbtn')[idx].classList.add('active');
  },

  renderTab(){
    const c = this.get(this.activeId);
    const host = document.getElementById('char-tab-content');
    if(this.activeTab==='identity') host.innerHTML = this.tabIdentity(c);
    if(this.activeTab==='stats') host.innerHTML = this.tabStats(c);
    if(this.activeTab==='skills') host.innerHTML = this.tabSkills(c);
    if(this.activeTab==='companions') host.innerHTML = this.tabCompanions(c);
    if(this.activeTab==='inventory') host.innerHTML = this.tabInventory(c);
    if(this.activeTab==='combat') host.innerHTML = this.tabCombat(c);
  },

  field(id, val){ this.update(this.activeId, c=>{ c[id]=val; }); },

  levelUp(id){
    this.update(id, c=>{
      c.level += 1;
      c.statPointsBonus = (c.statPointsBonus||0) + 1;
      c.talentPointsBonus = (c.talentPointsBonus||0) + 3;
      c.skillPointsBonus = (c.skillPointsBonus||0) + 1;
      c.gold += RULES.goldPerLevelAbove1;
    });
    toast('Leveled up! +1 Stat point, +3 Talent points, +1 Skill point, +100 gold.');
    this.renderEdit();
  }
};

/* ---------------------------- CHARACTER TAB: IDENTITY ---------------------------- */
Characters.tabIdentity = function(c){
  return `
  <div class="grid grid-2">
    <div class="card">
      <div class="card-title"><h2>Identity</h2></div>
      <div class="field"><label>Name</label><input type="text" value="${esc(c.name)}" onchange="Characters.setField('${c.id}','name',this.value,true)"></div>
      <div class="grid grid-2">
        <div class="field"><label>Ancestry</label>
          <select onchange="Characters.setAncestry('${c.id}',this.value)">
            <option value="">— Choose an Ancestry —</option>
            ${ANCESTRY_DB.map(a=>`<option value="${a.name}" ${c.ancestry===a.name?'selected':''}>${a.name}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Background</label>
          <select onchange="Characters.setBackground('${c.id}',this.value)">
            <option value="">— Choose a Background —</option>
            ${BACKGROUND_DB.map(b=>`<option value="${b.name}" ${c.background===b.name?'selected':''}>${b.name}</option>`).join('')}
          </select>
        </div>
      </div>
      ${this.ancestryConfigUI(c)}
      ${this.backgroundConfigUI(c)}
      <div class="grid grid-2">
        <div class="field"><label>Level</label><input type="number" min="1" value="${c.level}" onchange="Characters.setField('${c.id}','level',parseInt(this.value)||1,true)"></div>
        <div class="field"><label>Guild Rank</label>
          <select onchange="Characters.setField('${c.id}','rank',this.value,true)">
            ${RULES.ranks.map(r=>`<option value="${r.rank}" ${c.rank===r.rank?'selected':''}>${r.rank}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field"><label>Faults</label><textarea placeholder="e.g. Hunted, Chivalrous, Curious..." onchange="Characters.setField('${c.id}','faults',this.value,true)">${esc(c.faults)}</textarea></div>
    </div>
    <div class="card">
      <div class="card-title"><h2>Guild Standing</h2></div>
      <div class="field"><label>Party Reputation</label>
        <div class="btn-row" style="align-items:center;">
          <button class="btn small ghost" onclick="Characters.adjustReputation('${c.id}',-1)">−</button>
          <input type="number" min="0" value="${c.reputation||0}" style="max-width:100px; text-align:center;" onchange="Characters.setReputation('${c.id}',parseInt(this.value)||0)">
          <button class="btn small ghost" onclick="Characters.adjustReputation('${c.id}',1)">+</button>
          <span class="hint">Standing: <strong style="color:var(--brass,#b98f3f);">${repToRank(c.reputation||0)}</strong> · Party Level ${repToLevel(c.reputation||0)}</span>
        </div>
      </div>
      <table>
        <thead><tr><th>Rank</th><th>Reputation</th><th>Party Level</th><th>Gold Reward</th></tr></thead>
        <tbody>${RULES.ranks.map(r=>`<tr ${r.rank===repToRank(c.reputation||0)?'style="background:rgba(185,143,63,0.18); box-shadow:inset 3px 0 0 var(--brass,#b98f3f);"':''}><td>${r.rank}</td><td>${r.rep}</td><td>${r.level}</td><td>${r.gold}</td></tr>`).join('')}</tbody>
      </table>
      <div class="section-divider"></div>
      <div class="field"><label>Gold</label>
        <div class="btn-row">
          <input type="number" value="${c.gold}" style="max-width:140px;" onchange="Characters.setField('${c.id}','gold',parseInt(this.value)||0,true)">
          <span class="hint">Start: 600g at level 1, +100g per level above.</span>
        </div>
      </div>
      <div class="field"><label>Talent Marks</label>
        <div class="stepper">
          <button onclick="Characters.bump('${c.id}','talentMarks',-1,0,99)">−</button>
          <div class="val">${c.talentMarks}</div>
          <button onclick="Characters.bump('${c.id}','talentMarks',1,0,99)">+</button>
        </div>
        <p class="hint">Spend 5 to activate Overdrive. Earned on meaningful successes, group/leader checks, and standout roleplay.</p>
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-title"><h2>Notes</h2></div>
    <textarea rows="4" placeholder="Backstory, party ties, quirks..." onchange="Characters.setField('${c.id}','notes',this.value,true)">${esc(c.notes)}</textarea>
  </div>
  `;
};

/* ------------------- Background: talent choices & bonus ------------------- */
Characters.backgroundConfigUI = function(c){
  const bg = getBackground(c.background);
  if(!bg) return '';
  const choices = c.backgroundChoices || [];
  const pickers = [];
  for(let i=0;i<bg.choices;i++){
    const taken = new Set([...bg.fixed, ...choices.filter((_,j)=>j!==i)]);
    pickers.push(`
      <div class="field"><label>${bg.aspired ? 'Talent at 15 (rest start at 13)' : (bg.fixed.length ? 'Choice Talent (starts at 15)' : `Choice Talent ${i+1} (starts at 15)`)}</label>
        <select onchange="Characters.setBackgroundChoice('${c.id}',${i},this.value)">
          <option value="">— Choose a Talent —</option>
          ${RULES.talents.filter(t=>!taken.has(t)).map(t=>`<option value="${t}" ${choices[i]===t?'selected':''}>${t}</option>`).join('')}
        </select>
      </div>`);
  }
  return `
  <div class="field" style="border:1px solid rgba(185,143,63,0.3); border-radius:8px; padding:10px 12px; margin-top:6px;">
    <label>Background — ${esc(bg.name)}</label>
    ${bg.fixed.length ? `<p class="hint">Starts with 15 ${bg.fixed.join(' and ')}, and one other Talent of your choice at 15.</p>` : ''}
    ${bg.aspired ? `<p class="hint">Starts with 15 in one Talent of your choice and 13 in all the rest.</p>` : ''}
    ${(!bg.fixed.length && !bg.aspired) ? `<p class="hint">Starts with 15 in any three Talents of your choice.</p>` : ''}
    <div class="grid grid-${Math.min(bg.choices,3)}">${pickers.join('')}</div>
    <p class="hint"><strong>Bonus:</strong> ${esc(bg.bonus)}</p>
  </div>`;
};

/* When baselines change (new background or new choice talents), keep only the
   points the player actually SPENT above the old baselines. Background-granted
   ranks fall away and re-apply from the new baselines — anything left over is
   automatically refunded because spent points are computed from the baselines. */
function rebaseTalents(c, mutate){
  const oldBase = {};
  RULES.talents.forEach(t=>{ oldBase[t] = talentBaseFor(c, t); });
  mutate(c);
  RULES.talents.forEach(t=>{
    const spentAbove = Math.max(0, (c.talents[t]||10) - oldBase[t]);
    c.talents[t] = clamp(talentBaseFor(c, t) + spentAbove, 10, RULES.talentCap);
  });
}

Characters.setBackground = function(id, name){
  this.update(id, c=>{
    rebaseTalents(c, ch=>{
      ch.background = name;
      ch.backgroundChoices = [];
    });
  });
  this.renderEdit();
};

Characters.setBackgroundChoice = function(id, idx, talent){
  this.update(id, c=>{
    rebaseTalents(c, ch=>{
      ch.backgroundChoices = ch.backgroundChoices || [];
      ch.backgroundChoices[idx] = talent;
    });
  });
  this.renderEdit();
};

/* --------------------- Ancestry: config & innate skills -------------------- */
Characters.ancestryConfigUI = function(c){
  const anc = getAncestry(c.ancestry);
  if(!anc) return '';
  const cfg = c.ancestryConfig || {};
  let inner = `<p class="hint">${esc(anc.features||'')}</p>`;

  if(anc.halfBlood){
    const others = ANCESTRY_DB.filter(a=>!a.halfBlood);
    const pickSel = (slot, label)=>{
      const chosen = cfg['halfBlood'+slot];
      const other = cfg['halfBlood'+(slot==='A'?'B':'A')];
      const a = getAncestry(chosen);
      let sub = '';
      if(a && a.faunian){
        const cat = cfg['halfBloodCat'+slot];
        sub = `<select style="margin-top:6px;" onchange="Characters.setAncestryCfg('${c.id}','halfBloodCat${slot}',this.value)">
            <option value="">— Choose an animal category —</option>
            ${Object.keys(a.categories).map(k=>`<option value="${k}" ${cat===k?'selected':''}>${k}</option>`).join('')}
          </select>`;
        if(cat){
          sub += `<select style="margin-top:6px;" onchange="Characters.setAncestryCfg('${c.id}','halfBloodPick${slot}',this.value)">
            <option value="">— Pick one innate skill —</option>
            ${a.categories[cat].map(s=>`<option value="${esc(s.name)}" ${cfg['halfBloodPick'+slot]===s.name?'selected':''}>${esc(s.name)}</option>`).join('')}
          </select>
          <p class="hint" style="margin-top:4px;">A Half-Blood Faunian picks one skill from their category (not the usual two). Others from the same category cost 1 skill point each under "Ancestry Options".</p>`;
        }
      } else if(a){
        sub = `<select style="margin-top:6px;" onchange="Characters.setAncestryCfg('${c.id}','halfBloodPick${slot}',this.value)">
            <option value="">— Pick one innate skill —</option>
            ${this.halfBloodInnateList(a).map(s=>`<option value="${esc(s.name)}" ${cfg['halfBloodPick'+slot]===s.name?'selected':''}>${esc(s.name)}</option>`).join('')}
          </select>`;
      }
      return `
        <div class="field"><label>${label}</label>
          <select onchange="Characters.setAncestryCfg('${c.id}','halfBlood${slot}',this.value)">
            <option value="">— Choose —</option>
            ${others.filter(x=>x.name!==other).map(x=>`<option value="${x.name}" ${chosen===x.name?'selected':''}>${x.name}</option>`).join('')}
          </select>
          ${sub}
        </div>`;
    };
    inner += `<p class="hint">${esc(anc.halfBloodNote)}</p>
      <div class="grid grid-2">${pickSel('A','First Ancestry')}${pickSel('B','Second Ancestry')}</div>
      <p class="hint">Other innate skills from your two ancestries appear under "Ancestry Options" in the Skills tab (1 skill point each). Optional skills are not available to Half-Bloods.</p>`;
  }
  else if(anc.faunian){
    const cats = Object.keys(anc.categories);
    inner += `<p class="hint">${esc(anc.faunianNote)}</p>
      <div class="field"><label>Animal Category</label>
        <select onchange="Characters.setAncestryCfg('${c.id}','faunianCategory',this.value)">
          <option value="">— Choose a category —</option>
          ${cats.map(k=>`<option value="${k}" ${cfg.faunianCategory===k?'selected':''}>${k}</option>`).join('')}
        </select>
      </div>`;
    if(cfg.faunianCategory){
      const picks = cfg.faunianPicks || [];
      const skills = anc.categories[cfg.faunianCategory];
      inner += `<div class="field"><label>Pick two skills (free)</label>
        ${skills.map(s=>`
          <label style="display:flex; gap:8px; align-items:flex-start; margin:6px 0; font-weight:normal; cursor:pointer;">
            <input type="checkbox" ${picks.includes(s.name)?'checked':''} onchange="Characters.toggleFaunianPick('${c.id}','${esc(s.name)}')">
            <span><strong>${esc(s.name)}</strong> — ${esc(s.desc)}</span>
          </label>`).join('')}
        <p class="hint">Additional skills from your category can be bought for 1 skill point each under "Ancestry Options" in the Skills tab.</p>
      </div>`;
    }
  }
  else {
    inner += `<div class="field"><label>Innate Skills (free)</label>
      ${anc.innate.map(s=>`<p class="hint" style="margin:4px 0;"><strong>${esc(s.name)}:</strong> ${esc(s.desc)}</p>`).join('')}
    </div>`;
    if(anc.innateChoice){
      inner += `<div class="field"><label>${esc(anc.innateChoice.label)}</label>
        <select onchange="Characters.setAncestryCfg('${c.id}','arborianPath',this.value)">
          <option value="">— Choose —</option>
          ${anc.innateChoice.options.map(o=>`<option value="${esc(o.name)}" ${cfg.arborianPath===o.name?'selected':''}>${esc(o.name)}</option>`).join('')}
        </select>
        ${cfg.arborianPath ? `<p class="hint">${esc((anc.innateChoice.options.find(o=>o.name===cfg.arborianPath)||{}).desc||'')}</p>` : ''}
      </div>`;
    }
    if(anc.optional && anc.optional.length){
      inner += `<p class="hint">Optional skill${anc.optional.length>1?'s':''} (1 skill point each, in the Skills tab under "Ancestry Options"): ${anc.optional.map(s=>esc(s.name)).join(', ')}.</p>`;
    }
  }
  return `<div class="field" style="border:1px solid rgba(185,143,63,0.3); border-radius:8px; padding:10px 12px; margin-top:6px;">
    <label>Ancestry — ${esc(anc.name)}</label>${inner}</div>`;
};

Characters.halfBloodInnateList = function(anc){
  if(anc.faunian){
    // A Half-Blood Faunian descendant picks from all category skills
    return Object.values(anc.categories).flat();
  }
  const list = [...(anc.innate||[])];
  if(anc.innateChoice) list.push(...anc.innateChoice.options);
  return list;
};

Characters.setAncestry = function(id, name){
  this.update(id, c=>{
    c.ancestry = name;
    c.ancestryConfig = {};
    // Remove previously granted free innate skills; keep bought ancestry skills the player added
    c.skills = c.skills.filter(s=>!s.ancestryFree);
  });
  this.syncAncestrySkills(id);
  this.renderEdit();
};

Characters.setAncestryCfg = function(id, key, val){
  this.update(id, c=>{
    c.ancestryConfig = c.ancestryConfig || {};
    c.ancestryConfig[key] = val;
    if(key==='halfBloodA'){ c.ancestryConfig.halfBloodPickA = ''; c.ancestryConfig.halfBloodCatA = ''; }
    if(key==='halfBloodB'){ c.ancestryConfig.halfBloodPickB = ''; c.ancestryConfig.halfBloodCatB = ''; }
    if(key==='halfBloodCatA') c.ancestryConfig.halfBloodPickA = '';
    if(key==='halfBloodCatB') c.ancestryConfig.halfBloodPickB = '';
    if(key==='faunianCategory') c.ancestryConfig.faunianPicks = [];
  });
  this.syncAncestrySkills(id);
  this.renderEdit();
};

Characters.toggleFaunianPick = function(id, name){
  this.update(id, c=>{
    const cfg = c.ancestryConfig || (c.ancestryConfig = {});
    cfg.faunianPicks = cfg.faunianPicks || [];
    if(cfg.faunianPicks.includes(name)){
      cfg.faunianPicks = cfg.faunianPicks.filter(n=>n!==name);
    } else {
      if(cfg.faunianPicks.length>=2){ toast('Faunians pick two free skills — extra ones cost skill points (Skills tab).'); return; }
      cfg.faunianPicks.push(name);
    }
  });
  this.syncAncestrySkills(id);
  this.renderEdit();
};

/* Rebuild the free innate skill entries on the sheet from the current ancestry config. */
Characters.syncAncestrySkills = function(id){
  this.update(id, c=>{
    const anc = getAncestry(c.ancestry);
    c.skills = c.skills.filter(s=>!s.ancestryFree);
    if(!anc) return;
    const cfg = c.ancestryConfig || {};
    const grant = (s)=> c.skills.unshift({refId:null, name:s.name, category:'Ancestry', tags:['Innate'], cost:'', ap:'', range:'', desc:s.desc, ancestryFree:true, ranks:[]});

    if(anc.halfBlood){
      ['A','B'].forEach(slot=>{
        const a = getAncestry(cfg['halfBlood'+slot]);
        const pick = cfg['halfBloodPick'+slot];
        if(a && pick){
          const s = this.halfBloodInnateList(a).find(x=>x.name===pick);
          if(s) grant(s);
        }
      });
    } else if(anc.faunian){
      const cat = anc.categories[cfg.faunianCategory];
      (cfg.faunianPicks||[]).forEach(name=>{
        const s = (cat||[]).find(x=>x.name===name);
        if(s) grant(s);
      });
    } else {
      anc.innate.forEach(grant);
      if(anc.innateChoice && cfg.arborianPath){
        const s = anc.innateChoice.options.find(o=>o.name===cfg.arborianPath);
        if(s) grant(s);
      }
    }
  });
};

/* Ancestry skills purchasable with skill points (shown in the Skills tab). */
Characters.ancestryOptionPool = function(c){
  const anc = getAncestry(c.ancestry);
  if(!anc) return [];
  const cfg = c.ancestryConfig || {};
  const known = new Set(c.skills.map(s=>s.name));
  let pool = [];
  if(anc.halfBlood){
    // Other innate skills from the two chosen ancestries; never their optional skills.
    // A Faunian parent only offers the rest of the chosen animal category.
    ['A','B'].forEach(slot=>{
      const a = getAncestry(cfg['halfBlood'+slot]);
      if(!a) return;
      if(a.faunian){
        const cat = cfg['halfBloodCat'+slot];
        if(cat) pool.push(...(a.categories[cat]||[]).map(s=>({...s, src:cat+' trait'})));
      } else {
        pool.push(...this.halfBloodInnateList(a).map(s=>({...s, src:a.name+' innate'})));
      }
    });
  } else if(anc.faunian){
    const cat = anc.categories[cfg.faunianCategory] || [];
    pool = cat.map(s=>({...s, src:cfg.faunianCategory+' trait'}));
  } else {
    pool = (anc.optional||[]).map(s=>({...s, src:'Optional'}));
  }
  return pool.filter(s=>!known.has(s.name));
};

Characters.addAncestryOptionalSkill = function(id, name){
  const c = this.get(id);
  const s = this.ancestryOptionPool(c).find(x=>x.name===name);
  if(!s) return;
  this.update(id, ch=>{
    ch.skills.push({refId:null, name:s.name, category:'Ancestry', tags:[s.src||'Ancestry'], cost:'', ap:'', range:'', desc:s.desc, ranks:[]});
  });
  this.renderTab();
  toast(`${s.name} added (1 skill point).`);
};

Characters.setReputation = function(id, val){
  this.update(id, c=>{
    c.reputation = Math.max(0, val|0);
    c.rank = repToRank(c.reputation); // keep Guild Rank in step with standing
  });
  this.renderEdit();
};
Characters.adjustReputation = function(id, delta){
  const c = this.get(id);
  this.setReputation(id, (c.reputation||0) + delta);
};

Characters.setField = function(id, key, val, silent){
  this.update(id, c=>{ c[key]=val; });
  if(key==='name'){
    const heading = document.getElementById('char-name-heading');
    if(heading) heading.textContent = val;
    this.renderList();
  }
};

Characters.bump = function(id, key, delta, lo, hi){
  this.update(id, c=>{ c[key] = clamp((c[key]||0)+delta, lo, hi); });
  this.renderTab();
};

/* ---------------------------- CHARACTER TAB: STATS & TALENTS ---------------------------- */
Characters.tabStats = function(c){
  const remaining = statPointsRemaining(c.stats) + (c.statPointsBonus||0);
  const tSpent = talentPointsSpentFor(c);
  const tRemaining = RULES.talentPointsAtCreation + (c.talentPointsBonus||0) - tSpent;
  const hpMax = calcHPMax(c.stats.vitality);
  const evMax = calcEvasionMax(c.stats.dexterity);
  const dmg = damageBreakpoints(c.stats.attack);

  const statRow = (key,label,desc)=>`
    <div class="stat-box">
      <div class="label">${label}</div>
      <div class="stepper">
        <button onclick="Characters.adjustStat('${c.id}','${key}',-1)">−</button>
        <div class="val">${c.stats[key]}</div>
        <button onclick="Characters.adjustStat('${c.id}','${key}',1)">+</button>
      </div>
      <div class="sub">${desc}</div>
    </div>`;

  const talentRow = (key)=>{
    const base = talentBaseFor(c, key);
    return `
    <div class="stat-box" ${base>10?'style="border-color:rgba(185,143,63,0.55);"':''}>
      <div class="label">${key}${base>10?` <span style="color:var(--brass,#b98f3f); font-size:0.62rem;">(base ${base})</span>`:''}</div>
      <div class="stepper">
        <button onclick="Characters.adjustTalent('${c.id}','${key}',-1)">−</button>
        <div class="val">${c.talents[key]}</div>
        <button onclick="Characters.adjustTalent('${c.id}','${key}',1)">+</button>
      </div>
      <div class="sub" style="font-size:0.62rem;">${RULES.talentDesc[key]}</div>
    </div>`;
  };

  return `
  <div class="card">
    <div class="card-title">
      <h2>Core Stats</h2>
      <span class="badge ${remaining<0?'difficult':'trivial'}">${remaining} stat point${remaining===1?'':'s'} remaining</span>
    </div>
    <p class="hint">All stats start at 10. Distribute 15 points at creation (cap 18; lowering a stat below 10 frees up an extra point). +1 point per level.</p>
    <div class="grid grid-4">
      ${statRow('vitality','Vitality','HP &amp; resist ailments')}
      ${statRow('attack','Attack','Land hits, deal damage')}
      ${statRow('dexterity','Dexterity','Speed &amp; Evasion')}
      ${statRow('focus','Focus','Skill/item fuel')}
    </div>
    <div class="section-divider"></div>
    <div class="grid grid-4">
      <div class="stat-box"><div class="label">Max HP</div><div class="value">${hpMax}</div><div class="sub">½ Vitality, rounded up</div></div>
      <div class="stat-box"><div class="label">Max Focus</div><div class="value">${c.stats.focus}</div><div class="sub">= Focus stat</div></div>
      <div class="stat-box"><div class="label">Max Evasion</div><div class="value">${evMax}</div><div class="sub">+1 at 14/16/18 Dex</div></div>
      <div class="stat-box"><div class="label">AP / round</div><div class="value">${c.apMax}</div><div class="sub">standard party rate</div></div>
    </div>
  </div>

  <div class="card">
    <div class="card-title"><h2>Damage Guide — Attack ${c.stats.attack}</h2></div>
    <p class="hint">Attacks deal 1/2/3 damage depending on how far under the Target Number your 2d12 roll lands.</p>
    <table>
      <thead><tr><th>Roll Result</th><th>Damage</th></tr></thead>
      <tbody>
        <tr><td>Roll ≤ ${dmg.t3} (Attack − 8)</td><td><strong>3 damage</strong></td></tr>
        <tr><td>Roll ≤ ${dmg.t2} (Attack − 4)</td><td><strong>2 damage</strong></td></tr>
        <tr><td>Roll ≤ ${dmg.t1} (Attack)</td><td><strong>1 damage</strong></td></tr>
        <tr><td>Roll &gt; ${dmg.t1}</td><td>Miss</td></tr>
        <tr><td>Doubles (any value)</td><td><strong>Critical — double damage</strong></td></tr>
      </tbody>
    </table>
  </div>

  <div class="card">
    <div class="card-title">
      <h2>Talents</h2>
      <span class="badge ${tRemaining<0?'difficult':'trivial'}">${tRemaining} talent point${tRemaining===1?'':'s'} remaining</span>
    </div>
    <p class="hint">Non-background talents start at Rank 10 (your Background may adjust starting ranks). 3 points at creation, 1 point = +1 rank, cap 18. +3 points per level.</p>
    <div class="grid grid-4">
      ${RULES.talents.map(talentRow).join('')}
    </div>
  </div>
  `;
};

Characters.adjustStat = function(id, key, delta){
  this.update(id, c=>{
    const newVal = clamp(c.stats[key]+delta, 1, RULES.statCap);
    const wouldRemain = statPointsRemaining({...c.stats, [key]: newVal}) + (c.statPointsBonus||0);
    if(delta>0 && wouldRemain < 0){ toast('No stat points remaining.'); return; }
    c.stats[key] = newVal;
    if(key==='vitality'){ c.hpCurrent = Math.min(c.hpCurrent, calcHPMax(newVal)); if(c.hpCurrent===undefined) c.hpCurrent = calcHPMax(newVal); }
    if(key==='focus'){ c.focusCurrent = Math.min(c.focusCurrent, newVal); }
    if(key==='dexterity'){ c.evasionCurrent = Math.min(c.evasionCurrent, calcEvasionMax(newVal)); }
  });
  this.renderTab();
};

Characters.adjustTalent = function(id, key, delta){
  this.update(id, c=>{
    const base = talentBaseFor(c, key);
    const newVal = clamp(c.talents[key]+delta, base, RULES.talentCap);
    if(delta<0 && newVal < base){ toast(`${key} can't go below its ${base} starting rank from your Background.`); return; }
    if(delta>0){
      const spent = talentPointsSpentFor(c, {...c.talents, [key]: newVal});
      const remaining = RULES.talentPointsAtCreation + (c.talentPointsBonus||0) - spent;
      if(remaining < 0){ toast('No talent points remaining.'); return; }
    }
    c.talents[key] = newVal;
  });
  this.renderTab();
};

/* ---------------------------- CHARACTER TAB: SKILLS ---------------------------- */
Characters.skillFilter = { category: 'All', search: '' };

Characters.tabSkills = function(c){
  const skillsSpent = skillPointsSpent(c);
  const skillsRemaining = RULES.skillPointsAtCreation + (c.skillPointsBonus||0) - skillsSpent;
  const categories = ['All', ...Array.from(new Set(SKILLS_DB.map(s=>s.category)))];
  const f = this.skillFilter;
  const filtered = SKILLS_DB.filter(s=>{
    if(f.category!=='All' && s.category!==f.category) return false;
    if(f.search && !s.name.toLowerCase().includes(f.search.toLowerCase())) return false;
    return true;
  });
  const known = new Set(c.skills.filter(s=>s.refId).map(s=>s.refId));

  return `
  <div class="grid grid-2">
    <div class="card">
      <div class="card-title">
        <h2>Known Skills</h2>
        <span class="badge ${skillsRemaining<0?'difficult':'trivial'}">${skillsRemaining} skill point${skillsRemaining===1?'':'s'} remaining</span>
      </div>
      <p class="hint">1 point to unlock a skill, +1 more to Rank Up (where the skill allows it). 5 points at creation, +1 per level.</p>
      ${c.skills.length===0 ? `<p class="hint">No skills learned yet — add some from the list on the right, or create a custom one below.</p>` : ''}
      ${c.skills.map((s,idx)=>{
        const ranks = s.ranks || [];
        const def = s.refId ? SKILLS_DB.find(d=>d.id===s.refId) : null;
        const opts = (def && def.rankUps) || s.customRankable || null;
        const canRankUp = s.custom || s.customRankable || (opts && opts !== true);
        const rankLabels = ranks.map(rid=>{
          if(!opts || opts===true) return 'Ranked Up';
          const o = opts.find(x=>x.id===rid); return o ? o.name : 'Ranked Up';
        });
        return `
        <div class="skill-pick">
          <div class="info">
            <div class="name">${esc(s.name)} ${s.ancestryFree?'<span class="tag passive">Innate (free)</span>':''} ${rankLabels.map(l=>`<span class="tag passive">▲ ${esc(l)}</span>`).join(' ')}</div>
            <div class="meta-row">
              ${s.category?`<span class="tag">${esc(s.category)}</span>`:''}
              ${(s.tags||[]).map(t=>`<span class="tag ${t.toLowerCase()}">${t}</span>`).join('')}
            </div>
            ${s.cost||s.ap||s.range?`<div class="cost-line">${s.cost?('COST '+s.cost):''} ${s.ap?('· AP '+s.ap):''} ${s.range?('· RANGE '+s.range):''}</div>`:''}
            <div class="desc">${esc(s.desc||'')}</div>
            ${ranks.length && opts && opts!==true ? `<div class="desc" style="margin-top:6px;">${ranks.map(rid=>{const o=opts.find(x=>x.id===rid); return o?`<div>◼ <strong>${esc(o.name)}:</strong> ${esc(o.desc)}</div>`:'';}).join('')}</div>` : ''}
          </div>
          <div class="btn-row" style="flex-direction:column; align-items:flex-end;">
            ${(canRankUp || (def && def.rankUps)) ? `<button class="btn small ghost" onclick="Characters.rankUpSkill('${c.id}',${idx})">+ Rank Up</button>` : ''}
            ${ranks.length ? `<button class="btn small ghost" onclick="Characters.rankDownSkill('${c.id}',${idx})">− Rank Down</button>` : ''}
            <button class="btn small danger" onclick="Characters.removeSkill('${c.id}',${idx})">Remove</button>
          </div>
        </div>`;
      }).join('')}
      <div class="section-divider"></div>
      <button class="btn ghost" onclick="Characters.openCustomSkillModal('${c.id}')">+ Add Custom Skill</button>
      ${(()=>{
        const pool = Characters.ancestryOptionPool(c);
        if(!pool.length) return '';
        return `<div class="section-divider"></div>
          <div class="card-title"><h2>Ancestry Options</h2><span class="hint">1 skill point each</span></div>
          ${pool.map(s=>`
            <div class="skill-pick">
              <div class="info">
                <div class="name">${esc(s.name)}</div>
                <div class="meta-row"><span class="tag">${esc(c.ancestry)}</span>${s.src?`<span class="tag">${esc(s.src)}</span>`:''}</div>
                <div class="desc">${esc(s.desc)}</div>
              </div>
              <div><button class="btn small brass" onclick="Characters.addAncestryOptionalSkill('${c.id}','${esc(s.name)}')">+ Add</button></div>
            </div>`).join('')}`;
      })()}
    </div>

    <div class="card">
      <div class="card-title"><h2>Premade Skill List</h2></div>
      <div class="field"><input type="text" placeholder="Search skills..." value="${esc(f.search)}" oninput="Characters.setSkillSearch(this.value)"></div>
      <div class="pill-select" style="margin-bottom:14px;">
        ${categories.map(cat=>`<button class="${f.category===cat?'active':''}" onclick="Characters.setSkillCategory('${cat}')">${cat}</button>`).join('')}
      </div>
      <div style="max-height:640px; overflow-y:auto; padding-right:4px;">
      ${filtered.map(s=>`
        <div class="skill-pick">
          <div class="info">
            <div class="name">${esc(s.name)}</div>
            <div class="meta-row">
              <span class="tag">${esc(s.category)}</span>
              ${(s.tags||[]).map(t=>`<span class="tag ${t.toLowerCase()}">${t}</span>`).join('')}
            </div>
            ${s.cost||s.ap||s.range?`<div class="cost-line">${s.cost?('COST '+s.cost):''} ${s.ap?('· AP '+s.ap):''} ${s.range?('· RANGE '+s.range):''}</div>`:''}
            <div class="desc">${esc(s.desc||'')}</div>
          </div>
          <div>
            <button class="btn small ${known.has(s.id)?'ghost':'brass'}" ${known.has(s.id)?'disabled':''} onclick="Characters.addSkillFromList('${c.id}','${s.id}')">${known.has(s.id)?'Added':'+ Add'}</button>
          </div>
        </div>
      `).join('') || '<p class="hint">No skills match your search.</p>'}
      </div>
    </div>
  </div>
  `;
};

Characters.setSkillSearch = function(val){ this.skillFilter.search = val; this.renderTab(); };
Characters.setSkillCategory = function(cat){ this.skillFilter.category = cat; this.renderTab(); };

Characters.addSkillFromList = function(id, skillId){
  const def = SKILLS_DB.find(s=>s.id===skillId);
  if(!def) return;
  this.update(id, c=>{
    c.skills.push({ refId: def.id, name: def.name, category: def.category, tags: def.tags, cost: def.cost, ap: def.ap, range: def.range, desc: def.desc, ranks:[] });
  });
  this.renderTab();
  toast(`${def.name} added.`);
};

Characters.removeSkill = function(id, idx){
  this.update(id, c=>{ c.skills.splice(idx,1); });
  this.renderTab();
};

/* ------------------------- Rank Up / Rank Down ------------------------- */
Characters.rankUpSkill = function(id, idx){
  const c = this.get(id);
  const s = c.skills[idx];
  const def = s.refId ? SKILLS_DB.find(d=>d.id===s.refId) : null;
  const opts = def && def.rankUps;
  const ranks = s.ranks || [];

  // Custom / ancestry skills: a plain rank up with no defined options
  if(!opts){
    this.update(id, ch=>{ ch.skills[idx].ranks = (ch.skills[idx].ranks||[]).concat('custom'); });
    this.renderTab();
    toast(`${s.name} ranked up (1 skill point).`);
    return;
  }

  const available = opts.filter(o=>{
    const taken = ranks.filter(r=>r===o.id).length;
    if(taken >= (o.max||1)) return false;
    if(o.requires && !ranks.includes(o.requires)) return false;
    return true;
  });
  if(!available.length){ toast('No further Rank Ups available for this skill.'); return; }

  // Single available option → apply directly
  if(available.length===1 && opts.length===1){
    this.update(id, ch=>{ ch.skills[idx].ranks = (ch.skills[idx].ranks||[]).concat(available[0].id); });
    this.renderTab();
    toast(`${s.name} — ${available[0].name} (1 skill point).`);
    return;
  }

  // Multiple options → let the player choose
  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>Rank Up — ${esc(s.name)}</h2>
    <p class="subtitle">Choose one Rank Up option (costs 1 skill point).</p>
    ${opts.map(o=>{
      const taken = ranks.filter(r=>r===o.id).length;
      const locked = (o.requires && !ranks.includes(o.requires));
      const maxed = taken >= (o.max||1);
      const dis = locked || maxed;
      return `
      <div class="skill-pick" style="${dis?'opacity:0.5;':''}">
        <div class="info">
          <div class="name">${esc(o.name)} ${taken?`<span class="tag passive">taken ×${taken}</span>`:''} ${(o.max||1)>1?`<span class="tag">up to ×${o.max}</span>`:''}</div>
          <div class="desc">${esc(o.desc)}</div>
          ${locked?`<div class="cost-line">Requires: ${esc((opts.find(x=>x.id===o.requires)||{}).name||o.requires)}</div>`:''}
        </div>
        <div><button class="btn small brass" ${dis?'disabled':''} onclick="Characters.applyRankUp('${id}',${idx},'${o.id}')">Choose</button></div>
      </div>`;
    }).join('')}
  `);
};

Characters.applyRankUp = function(id, idx, optId){
  this.update(id, c=>{ c.skills[idx].ranks = (c.skills[idx].ranks||[]).concat(optId); });
  closeModal();
  this.renderTab();
  const s = this.get(id).skills[idx];
  toast(`${s.name} ranked up (1 skill point).`);
};

Characters.rankDownSkill = function(id, idx){
  const c = this.get(id);
  const s = c.skills[idx];
  const ranks = s.ranks || [];
  if(!ranks.length) return;
  const def = s.refId ? SKILLS_DB.find(d=>d.id===s.refId) : null;
  const opts = def && def.rankUps;

  // Only one rank taken, or no named options → just remove the last one
  if(ranks.length===1 || !opts){
    this.update(id, ch=>{ ch.skills[idx].ranks = (ch.skills[idx].ranks||[]).slice(0,-1); });
    this.renderTab();
    toast(`${s.name} ranked down — 1 skill point refunded.`);
    return;
  }

  // Multiple ranks → let the player pick which one to undo.
  // A rank that other taken ranks depend on can't be removed first.
  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>Rank Down — ${esc(s.name)}</h2>
    <p class="subtitle">Choose a Rank Up to remove. Its skill point is refunded.</p>
    ${ranks.map((rid,ri)=>{
      const o = opts.find(x=>x.id===rid) || {name:'Ranked Up', desc:''};
      const dependedOn = ranks.some(other=>{
        const od = opts.find(x=>x.id===other);
        return od && od.requires===rid;
      }) && ranks.filter(r=>r===rid).length===1;
      return `
      <div class="skill-pick" style="${dependedOn?'opacity:0.5;':''}">
        <div class="info">
          <div class="name">${esc(o.name)}</div>
          <div class="desc">${esc(o.desc)}</div>
          ${dependedOn?`<div class="cost-line">Another Rank Up depends on this — remove that one first.</div>`:''}
        </div>
        <div><button class="btn small danger" ${dependedOn?'disabled':''} onclick="Characters.applyRankDown('${id}',${idx},${ri})">Remove</button></div>
      </div>`;
    }).join('')}
  `);
};

Characters.applyRankDown = function(id, idx, rankIndex){
  this.update(id, c=>{ c.skills[idx].ranks.splice(rankIndex,1); });
  closeModal();
  this.renderTab();
  toast('Rank Up removed — 1 skill point refunded.');
};

Characters.openCustomSkillModal = function(id){
  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>Custom Skill</h2>
    <p class="subtitle">Add a homebrew or ancestry-specific skill not in the premade list.</p>
    <div class="field"><label>Name</label><input type="text" id="cs-name" placeholder="Skill name"></div>
    <div class="grid grid-2">
      <div class="field"><label>Category</label><input type="text" id="cs-category" placeholder="e.g. Ancestry, Homebrew"></div>
      <div class="field"><label>Tags (comma separated)</label><input type="text" id="cs-tags" placeholder="Magic, Passive, Reaction, Concentration"></div>
    </div>
    <div class="grid grid-3">
      <div class="field"><label>Cost</label><input type="text" id="cs-cost" placeholder="e.g. 2 Focus"></div>
      <div class="field"><label>AP</label><input type="text" id="cs-ap" placeholder="e.g. 1"></div>
      <div class="field"><label>Range</label><input type="text" id="cs-range" placeholder="e.g. Short"></div>
    </div>
    <div class="field"><label>Description</label><textarea id="cs-desc" rows="3"></textarea></div>
    <div class="btn-row">
      <button class="btn primary" onclick="Characters.saveCustomSkill('${id}')">Add Skill</button>
      <button class="btn ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);
};

Characters.saveCustomSkill = function(id){
  const name = document.getElementById('cs-name').value.trim();
  if(!name){ toast('Give the skill a name.'); return; }
  const category = document.getElementById('cs-category').value.trim() || 'Custom';
  const tags = document.getElementById('cs-tags').value.split(',').map(t=>t.trim()).filter(Boolean);
  const cost = document.getElementById('cs-cost').value.trim();
  const ap = document.getElementById('cs-ap').value.trim();
  const range = document.getElementById('cs-range').value.trim();
  const desc = document.getElementById('cs-desc').value.trim();
  this.update(id, c=>{
    c.skills.push({ refId:null, name, category, tags, cost, ap, range, desc, custom:true, ranks:[] });
  });
  closeModal();
  this.renderTab();
  toast(`${name} added.`);
};

/* ---------------------------- CHARACTER TAB: COMPANIONS ---------------------------- */
/* Presets for the most common companion sources: Tamer tames, Necromancer
   skeletons and hordes, and Tinkerer golems. */
const COMPANION_PRESETS = {
  'Tamed Beast': {kind:'Tame', hp:10, ap:1, armor:0,
    abilities:'Retains all of its original abilities and reactions. Activating its abilities and reactions costs you 2 Focus.',
    notes:'Form Bond: max HP is capped at your maximum HP (grows with yours until it reaches its original HP). Lives in your Stable (up to 3 creatures); if it dies, it returns to the Stable to recover and can\u2019t be summoned until the next adventuring day.'},
  'Skeleton': {kind:'Undead', hp:6, ap:1, armor:0,
    abilities:'Has the Unbreathing and Darkvision skills.',
    notes:'From Raise Skeleton. Obeys simple commands, lacks problem solving, cannot speak or solve puzzles. Lasts until destroyed or dismissed.'},
  'Skeletal Knight': {kind:'Undead', hp:10, ap:2, armor:0,
    abilities:'15 Attack. Has the Unbreathing and Darkvision skills.',
    notes:'From Army of Bones (Rank Up).'},
  'Bone Horde': {kind:'Horde', hp:3, ap:1, armor:0,
    abilities:'Horde attacks gain bonus damage equal to half the Horde\u2019s current HP (max +4) \u2014 shown live on this card as HP changes. Can move through and occupy other creatures\u2019 spaces and block narrow passages.',
    notes:'Horde HP = number of undead in it (max 15). Each 1 damage removes one undead. Spend 1 AP to add up to 3 of your undead to the Horde, recovering its HP. Only 1 Horde active at a time.'},
  'Tinker Golem': {kind:'Golem', hp:10, ap:1, armor:0,
    abilities:'Immune to Poison damage and to attacks and conditions that require a Vitality roll. Has the Unbreathing and Rank 2 Compartment skills.',
    notes:'From Create Golem: costs -5 maximum Focus until the next day. Tiny, Small, or Medium. Only one golem can accompany you in combat at a time.'},
  'Familiar / Summon': {kind:'Summon', hp:6, ap:1, armor:0, abilities:'', notes:'Summons created through skills are permanently destroyed when they fall.'},
  'Custom': {kind:'Other', hp:8, ap:1, armor:0, abilities:'', notes:''}
};

Characters.tabCompanions = function(c){
  const comps = c.companions || [];
  return `
  <div class="card">
    <div class="card-title">
      <h2>Companions</h2>
      <button class="btn brass small" onclick="Characters.openCompanionModal('${c.id}')">+ Add Companion</button>
    </div>
    <p class="hint">Companions and summons act on your turn and have <strong>1 AP by default</strong> — you can spend your own AP to give them additional actions. Companions have no Focus; you spend your own Focus to activate their abilities. You can have <strong>1 companion and 1 horde</strong> active at a time unless a skill or relic says otherwise. Call freely at the start of battle; if a companion falls, call a new one with 1 AP and 3 Focus (or a summoning skill). Dismissal is free.</p>
    ${comps.length===0 ? `<div class="empty-state"><div class="glyph">&#128062;</div>No companions yet. Tames, skeletons, hordes, golems, and summons all live here.</div>` : comps.map((cp,idx)=>{
      const hordeBonus = cp.kind==='Horde' ? Math.min(4, Math.floor((cp.hpCurrent||0)/2)) : null;
      return `
      <div class="skill-pick" style="align-items:flex-start;">
        <div class="info" style="flex:1;">
          <div class="name">${esc(cp.name)} <span class="tag">${esc(cp.kind)}</span> ${cp.status && cp.status!=='Active' ? `<span class="tag passive">${esc(cp.status)}</span>`:''}</div>
          ${cp.sizeType?`<div class="cost-line">${esc(cp.sizeType)}</div>`:''}
          <div class="btn-row" style="margin:8px 0; flex-wrap:wrap; gap:14px;">
            <span style="white-space:nowrap;">HP
              <button class="icon-btn" onclick="Characters.bumpCompanion('${c.id}',${idx},'hpCurrent',-1)">−</button>
              <strong>${cp.hpCurrent}</strong>/${cp.hp}
              <button class="icon-btn" onclick="Characters.bumpCompanion('${c.id}',${idx},'hpCurrent',1)">+</button>
            </span>
            ${cp.armor>0?`<span style="white-space:nowrap;">Armor
              <button class="icon-btn" onclick="Characters.bumpCompanion('${c.id}',${idx},'armorCurrent',-1)">−</button>
              <strong>${cp.armorCurrent}</strong>/${cp.armor}
              <button class="icon-btn" onclick="Characters.bumpCompanion('${c.id}',${idx},'armorCurrent',1)">+</button>
            </span>`:''}
            <span style="white-space:nowrap;">AP
              <button class="icon-btn" onclick="Characters.bumpCompanion('${c.id}',${idx},'apCurrent',-1)">−</button>
              <strong>${cp.apCurrent}</strong>/${cp.ap}
              <button class="icon-btn" onclick="Characters.bumpCompanion('${c.id}',${idx},'apCurrent',1)">+</button>
            </span>
            ${hordeBonus!==null?`<span class="tag" style="border-color:var(--brass,#b98f3f); color:var(--brass,#b98f3f); font-weight:bold;">Bonus damage: +${hordeBonus} (half of ${cp.hpCurrent} current HP, max +4)</span>`:''}
          </div>
          ${cp.abilities?`<div class="desc" style="white-space:pre-wrap;">${esc(cp.abilities)}</div>`:''}
          ${cp.notes?`<div class="desc" style="white-space:pre-wrap; margin-top:6px; opacity:0.8;">${esc(cp.notes)}</div>`:''}
        </div>
        <div class="btn-row" style="flex-direction:column; align-items:flex-end;">
          <select style="max-width:130px;" onchange="Characters.setCompanionField('${c.id}',${idx},'status',this.value)">
            ${['Active','In Stable','Recovering','Dismissed'].map(s=>`<option value="${s}" ${cp.status===s?'selected':''}>${s}</option>`).join('')}
          </select>
          <button class="btn small ghost" onclick="Characters.refreshCompanion('${c.id}',${idx},'hp')">Refresh HP</button>
          <button class="btn small ghost" onclick="Characters.refreshCompanion('${c.id}',${idx},'ap')">Refresh AP</button>
          <button class="btn small ghost" onclick="Characters.openCompanionModal('${c.id}',${idx})">Edit</button>
          <button class="btn small danger" onclick="Characters.removeCompanion('${c.id}',${idx})">Remove</button>
        </div>
      </div>`;
    }).join('')}
  </div>`;
};

Characters.openCompanionModal = function(id, idx){
  const c = this.get(id);
  const editing = idx!==undefined;
  const cp = editing ? c.companions[idx] : {name:'', kind:'Tame', sizeType:'', hp:10, armor:0, ap:1, abilities:'', notes:'', status:'Active'};
  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>${editing?'Edit':'Add'} Companion</h2>
    ${!editing?`<div class="field"><label>Start from a preset</label>
      <select id="cp-preset" onchange="Characters.applyCompanionPreset()">
        <option value="">— Choose a preset (optional) —</option>
        ${Object.keys(COMPANION_PRESETS).map(k=>`<option value="${k}">${k}</option>`).join('')}
      </select>
    </div>`:''}
    <div class="grid grid-2">
      <div class="field"><label>Name</label><input type="text" id="cp-name" value="${esc(cp.name)}" placeholder="e.g. Fang, Rattles, CABBY..."></div>
      <div class="field"><label>Kind</label>
        <select id="cp-kind">
          ${['Tame','Undead','Horde','Golem','Summon','Other'].map(k=>`<option value="${k}" ${cp.kind===k?'selected':''}>${k}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="field"><label>Size &amp; Type</label><input type="text" id="cp-sizetype" value="${esc(cp.sizeType||'')}" placeholder="e.g. [Medium] [Beast]"></div>
    <div class="grid grid-3">
      <div class="field"><label>Max HP</label><input type="number" id="cp-hp" min="1" value="${cp.hp}"></div>
      <div class="field"><label>Armor</label><input type="number" id="cp-armor" min="0" value="${cp.armor}"></div>
      <div class="field"><label>AP per turn</label><input type="number" id="cp-ap" min="1" value="${cp.ap}"></div>
    </div>
    <p class="hint" id="cp-horde-hint" style="${cp.kind==='Horde'?'':'display:none;'}">Horde: set Max HP to the number of undead in it (max 15). Bonus damage = half current HP (max +4) — shown live on the card.</p>
    <div class="field"><label>Abilities &amp; Reactions</label><textarea id="cp-abilities" rows="3" placeholder="Attacks, traits, reactions... (activating abilities costs you 2 Focus for Tames)">${esc(cp.abilities)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="cp-notes" rows="2" placeholder="Origin skill, quirks, stable slot...">${esc(cp.notes)}</textarea></div>
    <div class="btn-row">
      <button class="btn primary" onclick="Characters.saveCompanion('${id}', ${editing?idx:'null'})">Save Companion</button>
      <button class="btn ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);
  const kindEl = document.getElementById('cp-kind');
  kindEl.addEventListener('change', ()=>{
    document.getElementById('cp-horde-hint').style.display = kindEl.value==='Horde' ? '' : 'none';
  });
};

Characters.applyCompanionPreset = function(){
  const key = document.getElementById('cp-preset').value;
  const p = COMPANION_PRESETS[key];
  if(!p) return;
  document.getElementById('cp-kind').value = p.kind;
  document.getElementById('cp-hp').value = p.hp;
  document.getElementById('cp-armor').value = p.armor;
  document.getElementById('cp-ap').value = p.ap;
  document.getElementById('cp-abilities').value = p.abilities;
  document.getElementById('cp-notes').value = p.notes;
  if(!document.getElementById('cp-name').value) document.getElementById('cp-name').value = key==='Custom' ? '' : key;
  document.getElementById('cp-horde-hint').style.display = p.kind==='Horde' ? '' : 'none';
};

Characters.saveCompanion = function(id, idx){
  const name = document.getElementById('cp-name').value.trim();
  if(!name){ toast('Give the companion a name.'); return; }
  const hp = Math.max(1, parseInt(document.getElementById('cp-hp').value)||1);
  const armor = Math.max(0, parseInt(document.getElementById('cp-armor').value)||0);
  const ap = Math.max(1, parseInt(document.getElementById('cp-ap').value)||1);
  const data = {
    name,
    kind: document.getElementById('cp-kind').value,
    sizeType: document.getElementById('cp-sizetype').value.trim(),
    hp, armor, ap,
    abilities: document.getElementById('cp-abilities').value.trim(),
    notes: document.getElementById('cp-notes').value.trim()
  };
  this.update(id, c=>{
    c.companions = c.companions || [];
    if(idx===null || idx===undefined){
      c.companions.push({...data, hpCurrent:hp, armorCurrent:armor, apCurrent:ap, status:'Active'});
    } else {
      const cp = c.companions[idx];
      Object.assign(cp, data);
      cp.hpCurrent = Math.min(cp.hpCurrent ?? hp, hp);
      cp.armorCurrent = Math.min(cp.armorCurrent ?? armor, armor);
      cp.apCurrent = Math.min(cp.apCurrent ?? ap, ap);
    }
  });
  closeModal();
  this.renderTab();
  toast(`${name} saved.`);
};

Characters.bumpCompanion = function(id, idx, key, delta){
  this.update(id, c=>{
    const cp = c.companions[idx];
    if(!cp) return;
    const caps = {hpCurrent:cp.hp, armorCurrent:cp.armor, apCurrent:cp.ap};
    cp[key] = clamp((cp[key]||0)+delta, 0, caps[key]);
  });
  this.renderTab();
};

/* Restore a companion's pools to max: 'hp' refills HP and Armor, 'ap' refills AP. */
Characters.refreshCompanion = function(id, idx, what){
  let name='';
  this.update(id, c=>{
    const cp = c.companions[idx];
    if(!cp) return;
    name = cp.name;
    if(what==='hp'){ cp.hpCurrent = cp.hp; cp.armorCurrent = cp.armor; }
    else { cp.apCurrent = cp.ap; }
  });
  this.renderTab();
  toast(what==='hp' ? `${name} restored to full HP${'.'}` : `${name}'s AP refreshed.`);
};

Characters.setCompanionField = function(id, idx, key, val){
  if(key==='_r'){ this.renderTab(); return; }
  this.update(id, c=>{ if(c.companions[idx]) c.companions[idx][key] = val; });
  this.renderTab();
};

Characters.removeCompanion = function(id, idx){
  const c = this.get(id);
  const cp = c.companions[idx];
  if(!confirm(`Remove ${cp?cp.name:'this companion'}?`)) return;
  this.update(id, ch=>{ ch.companions.splice(idx,1); });
  this.renderTab();
  toast('Companion removed.');
};

/* ---------------------------- CHARACTER TAB: INVENTORY ---------------------------- */
Characters.tabInventory = function(c){
  return `
  <div class="card">
    <div class="card-title"><h2>Gear Framework</h2></div>
    <p class="hint">Every adventurer can equip and have ready: 1 Main Hand, 1 Off Hand, Armor, up to 3 Consumables, 1 Tool Kit, and 1 Trinket — each requiring only 1 AP to use. Two-handed weapons take up both Main Hand and Off Hand. Starting weapons and cosmetic starting armor are free and don't take a slot.</p>
    <p class="hint">Critical Success (doubles) deals double damage — and even if the doubles would exceed your TN and miss, it's still a Critical Success dealing 2 damage.</p>
    <div class="grid grid-4">
      ${RULES.gearSlots.map(slot=>{
        const item = c.inventory.find(i=>i.slot===slot);
        let wline = '';
        if(item && (slot==='Main Hand'||slot==='Off Hand') && item.wtype){
          wline = item.wtype==='ranged'
            ? `<div class="sub" style="font-size:0.62rem; margin-top:4px;">Ranged · Range: Short (TN 10 at Medium) · Reload 1 AP</div>`
            : `<div class="sub" style="font-size:0.62rem; margin-top:4px;">Melee · Range: Adjacent</div>`;
        }
        return `<div class="stat-box" style="text-align:left; padding:10px 12px;">
          <div class="label">${slot}</div>
          <div style="font-family:var(--font-display); color:${item?'var(--parchment)':'var(--parchment-faint)'}; font-size:0.92rem; min-height:1.3em;">${item?esc(item.name):'— empty —'}</div>
          ${wline}
        </div>`;
      }).join('')}
    </div>
  </div>

  <div class="card">
    <div class="card-title">
      <h2>Inventory</h2>
      <button class="btn brass small" onclick="Characters.openItemModal('${c.id}')">+ Add Item</button>
    </div>
    ${c.inventory.length===0 ? `<div class="empty-state"><div class="glyph">&#127890;</div>No items yet. Add starting gear, consumables, and loot here.</div>` : `
    <table>
      <thead><tr><th>Name</th><th>Slot</th><th>Qty</th><th>Notes</th><th></th></tr></thead>
      <tbody>
        ${c.inventory.map((it,idx)=>`
          <tr>
            <td>${esc(it.name)}</td>
            <td>${esc(it.slot||'—')}${it.wtype?` <span class="tag">${it.wtype==='ranged'?'Ranged':'Melee'}</span>`:''}</td>
            <td>${it.qty||1}</td>
            <td>${esc(it.notes||'')}</td>
            <td><div class="btn-row">
              <button class="icon-btn" onclick="Characters.openItemModal('${c.id}',${idx})">&#9998;</button>
              <button class="icon-btn" onclick="Characters.removeItem('${c.id}',${idx})">&times;</button>
            </div></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    `}
  </div>
  `;
};

Characters.openItemModal = function(id, idx){
  const c = this.get(id);
  const editing = idx!==undefined;
  const item = editing ? c.inventory[idx] : {name:'', slot:'', qty:1, notes:''};
  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>${editing?'Edit':'Add'} Item</h2>
    <div class="field"><label>Name</label><input type="text" id="it-name" value="${esc(item.name)}" placeholder="e.g. Longsword, Healing Potion"></div>
    <div class="grid grid-2">
      <div class="field"><label>Gear Slot (optional)</label>
        <select id="it-slot" onchange="Characters.toggleWeaponFields()">
          <option value="">— Not equipped / stored —</option>
          ${RULES.gearSlots.map(s=>`<option value="${s}" ${item.slot===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Quantity</label><input type="number" id="it-qty" min="0" value="${item.qty||1}"></div>
    </div>
    <div class="field" id="it-wtype-wrap" style="display:none;">
      <label>Weapon Type</label>
      <select id="it-wtype" onchange="Characters.toggleWeaponFields()">
        <option value="" ${!item.wtype?'selected':''}>— Not a weapon —</option>
        <option value="melee" ${item.wtype==='melee'?'selected':''}>Melee</option>
        <option value="ranged" ${item.wtype==='ranged'?'selected':''}>Ranged</option>
      </select>
      <p class="hint" id="it-wtype-hint" style="display:none;"></p>
    </div>
    <div class="field"><label>Notes</label><textarea id="it-notes" rows="2" placeholder="Damage type, weight, effects...">${esc(item.notes||'')}</textarea></div>
    <div class="btn-row">
      <button class="btn primary" onclick="Characters.saveItem('${id}', ${editing?idx:'null'})">Save Item</button>
      <button class="btn ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);
  this.toggleWeaponFields();
};

/* Show the Weapon Type field only for hand slots, with the matching rules text. */
Characters.toggleWeaponFields = function(){
  const slotEl = document.getElementById('it-slot');
  const wrap = document.getElementById('it-wtype-wrap');
  if(!slotEl || !wrap) return;
  const isHand = slotEl.value==='Main Hand' || slotEl.value==='Off Hand';
  wrap.style.display = isHand ? '' : 'none';
  const wtypeEl = document.getElementById('it-wtype');
  const hint = document.getElementById('it-wtype-hint');
  if(!wtypeEl || !hint) return;
  if(!isHand){ wtypeEl.value=''; hint.style.display='none'; return; }
  if(wtypeEl.value==='melee'){
    hint.textContent = 'Melee — Range: Adjacent.';
    hint.style.display = '';
  } else if(wtypeEl.value==='ranged'){
    hint.textContent = 'Ranged — Range: Short (Attack at TN 10 to shoot at Medium). Reload: 1 AP between shots.';
    hint.style.display = '';
  } else {
    hint.style.display = 'none';
  }
};

Characters.saveItem = function(id, idx){
  const name = document.getElementById('it-name').value.trim();
  if(!name){ toast('Give the item a name.'); return; }
  const slot = document.getElementById('it-slot').value;
  const qty = parseInt(document.getElementById('it-qty').value) || 1;
  const notes = document.getElementById('it-notes').value.trim();
  const wtypeEl = document.getElementById('it-wtype');
  const isHand = slot==='Main Hand' || slot==='Off Hand';
  const wtype = (isHand && wtypeEl) ? wtypeEl.value : '';
  this.update(id, c=>{
    if(idx===null || idx===undefined){
      c.inventory.push({name, slot, qty, notes, wtype});
    } else {
      c.inventory[idx] = {name, slot, qty, notes, wtype};
    }
  });
  closeModal();
  this.renderTab();
};

Characters.removeItem = function(id, idx){
  this.update(id, c=>{ c.inventory.splice(idx,1); });
  this.renderTab();
};

/* ---------------------------- CHARACTER TAB: COMBAT TRACKER ---------------------------- */
Characters.tabCombat = function(c){
  const hpMax = calcHPMax(c.stats.vitality);
  const evMax = calcEvasionMax(c.stats.dexterity);
  const dmg = damageBreakpoints(c.stats.attack);
  const hpPct = clamp((c.hpCurrent/hpMax)*100,0,100);
  const focusPct = clamp((c.focusCurrent/c.stats.focus)*100,0,100);
  const evPct = evMax>0 ? clamp((c.evasionCurrent/evMax)*100,0,100) : 0;

  return `
  <div class="grid grid-2">
    <div class="card">
      <div class="card-title"><h2>&#10084; Hit Points</h2><span class="hint">${c.hpCurrent} / ${hpMax}</span></div>
      <div class="bar-track"><div class="bar-fill hp" style="width:${hpPct}%"></div></div>
      <div class="stepper" style="margin-top:14px;">
        <button onclick="Characters.bumpTracker('${c.id}','hpCurrent',-1,0,${hpMax})">−1</button>
        <div class="val">${c.hpCurrent}</div>
        <button onclick="Characters.bumpTracker('${c.id}','hpCurrent',1,0,${hpMax})">+1</button>
      </div>
      <div class="btn-row" style="justify-content:center; margin-top:10px;">
        <button class="btn small ghost" onclick="Characters.bumpTracker('${c.id}','hpCurrent',-5,0,${hpMax})">−5</button>
        <button class="btn small ghost" onclick="Characters.setTracker('${c.id}','hpCurrent',${hpMax})">Full Heal</button>
        <button class="btn small ghost" onclick="Characters.bumpTracker('${c.id}','hpCurrent',5,0,${hpMax})">+5</button>
      </div>
      ${c.hpCurrent<=0 ? `<p class="hint warn" style="text-align:center;margin-top:10px;">At 0 HP: roll Vitality each time hit, with a growing −1 penalty. Failure knocks you unconscious until next scene or you regain HP.</p>` : ''}
    </div>

    <div class="card">
      <div class="card-title"><h2>&#10022; Focus</h2><span class="hint">${c.focusCurrent} / ${c.stats.focus}</span></div>
      <div class="bar-track"><div class="bar-fill focus" style="width:${focusPct}%"></div></div>
      <div class="stepper" style="margin-top:14px;">
        <button onclick="Characters.bumpTracker('${c.id}','focusCurrent',-1,0,${c.stats.focus})">−1</button>
        <div class="val">${c.focusCurrent}</div>
        <button onclick="Characters.bumpTracker('${c.id}','focusCurrent',1,0,${c.stats.focus})">+1</button>
      </div>
      <div class="btn-row" style="justify-content:center; margin-top:10px;">
        <button class="btn small brass" onclick="Characters.setTracker('${c.id}','focusCurrent',${c.stats.focus})">New Scene (Full Restore)</button>
      </div>
      <p class="hint" style="text-align:center;margin-top:10px;">Focus cannot be recovered outside of skills, items, or entering a new scene.</p>
    </div>

    <div class="card">
      <div class="card-title"><h2>&#128737; Armor</h2><span class="hint">${c.armorCurrent} current</span></div>
      <div class="field"><label>Natural / Baseline Armor</label><input type="number" min="0" value="${c.armorNatural||0}" onchange="Characters.setField('${c.id}','armorNatural',parseInt(this.value)||0)"></div>
      <div class="stepper">
        <button onclick="Characters.bumpTracker('${c.id}','armorCurrent',-1,0,99)">−1</button>
        <div class="val">${c.armorCurrent}</div>
        <button onclick="Characters.bumpTracker('${c.id}','armorCurrent',1,0,99)">+1</button>
      </div>
      <div class="btn-row" style="justify-content:center; margin-top:10px;">
        <button class="btn small brass" onclick="Characters.setTracker('${c.id}','armorCurrent',${c.armorNatural||0})">New Scene (Reset to Natural)</button>
      </div>
      <p class="hint" style="text-align:center;margin-top:10px;">Armor is temporary HP, reduced before HP. Refreshes between scenes. Multiple temporary sources don't stack — keep current or take the new one.</p>
    </div>

    <div class="card">
      <div class="card-title"><h2>&#128100; Evasion</h2><span class="hint">${c.evasionCurrent} / ${evMax}</span></div>
      <div class="bar-track"><div class="bar-fill evasion" style="width:${evPct}%"></div></div>
      <div class="stepper" style="margin-top:14px;">
        <button onclick="Characters.bumpTracker('${c.id}','evasionCurrent',-1,0,${evMax})">−1</button>
        <div class="val">${c.evasionCurrent}</div>
        <button onclick="Characters.bumpTracker('${c.id}','evasionCurrent',1,0,${evMax})">+1</button>
      </div>
      <div class="btn-row" style="justify-content:center; margin-top:10px;">
        <button class="btn small brass" onclick="Characters.setTracker('${c.id}','evasionCurrent',${evMax})">New Scene (Full Restore)</button>
      </div>
      <p class="hint" style="text-align:center;margin-top:10px;">+1 Evasion at 14/16/18 Dexterity. Fully avoid an attack; doesn't recover until next scene.</p>
    </div>
  </div>

  <div class="card">
    <div class="card-title"><h2>&#9889; Action Points</h2></div>
    <div class="pip-row">
      ${Array.from({length: c.apMax}).map((_,i)=>`<div class="pip ${i<c.apCurrent?'filled':''}" onclick="Characters.setTracker('${c.id}','apCurrent',${i+1})">${i+1}</div>`).join('')}
    </div>
    <div class="btn-row" style="justify-content:center; margin-top:14px;">
      <button class="btn small ghost" onclick="Characters.bumpTracker('${c.id}','apCurrent',-1,0,${c.apMax})">Spend 1 AP</button>
      <button class="btn small brass" onclick="Characters.setTracker('${c.id}','apCurrent',${c.apMax})">New Round (Reset)</button>
      <button class="btn small ghost" onclick="Characters.setTracker('${c.id}','apCurrent',0)">Set to 0</button>
    </div>
    <div class="field" style="margin-top:14px; max-width:200px;"><label>Max AP (buffs/drawbacks)</label>
      <input type="number" min="1" value="${c.apMax}" onchange="Characters.setApMax('${c.id}', parseInt(this.value)||3)">
    </div>
    <p class="hint" style="margin-top:6px;">3 AP per round by default. Doesn't carry over between rounds. Reactions used off-turn don't cost you AP, but grant the GM 1 AP unless used as a normal action.</p>
  </div>

  <div class="card">
    <div class="card-title"><h2>Damage Guide — Attack ${c.stats.attack}</h2></div>
    <div class="grid grid-3">
      <div class="stat-box"><div class="label">Roll ≤ ${dmg.t3}</div><div class="value">3</div><div class="sub">damage</div></div>
      <div class="stat-box"><div class="label">Roll ≤ ${dmg.t2}</div><div class="value">2</div><div class="sub">damage</div></div>
      <div class="stat-box"><div class="label">Roll ≤ ${dmg.t1}</div><div class="value">1</div><div class="sub">damage</div></div>
    </div>
  </div>
  `;
};

Characters.bumpTracker = function(id, key, delta, lo, hi){
  this.update(id, c=>{ c[key] = clamp((c[key]||0)+delta, lo, hi); });
  this.renderTab();
};
Characters.setTracker = function(id, key, val){
  this.update(id, c=>{ c[key] = val; });
  this.renderTab();
};
Characters.setApMax = function(id, val){
  this.update(id, c=>{ c.apMax = Math.max(1,val); c.apCurrent = Math.min(c.apCurrent, c.apMax); });
  this.renderTab();
};

/* ======================================================================
   ENCOUNTERS (GM Tools) — Monster & Encounter Builder
   ====================================================================== */
function newMonster(name){
  return {
    id: uid('mon'),
    name: name || 'New Creature',
    tier: 'Medium', role: 'Bruiser', size: 'Medium', type: 'Humanoid',
    stats: { vitality:10, attack:10, dexterity:10, focus:10 },
    hp: 10, hpCurrent: 10,
    armor: 0, armorCurrent: 0,
    evasion: 0, evasionCurrent: 0,
    traits: '', abilities: '', reactions: '', description: '', behavior: ''
  };
}

function newEncounter(name){
  return {
    id: uid('enc'),
    name: name || 'New Encounter',
    partySize: 4,
    difficulty: 'Medium',
    gmAP: 0,
    monsters: [],
    notes: ''
  };
}

const Encounters = {
  activeId: null,

  renderList(){
    const encs = Store.loadEncounters();
    const wrap = document.getElementById('enc-list-wrap');
    if(!encs.length){
      wrap.innerHTML = `<div class="empty-state"><div class="glyph">&#128128;</div>
        <div>No encounters brewed yet.</div>
        <div class="btn-row" style="justify-content:center;margin-top:14px;">
          <button class="btn primary" onclick="Encounters.openNew()">+ Build your first Encounter</button>
        </div></div>`;
      return;
    }
    wrap.innerHTML = `<div class="card-grid">` + encs.map(e=>{
      const totalHP = e.monsters.reduce((a,m)=>a+(m.hp||0),0);
      return `<div class="char-card" onclick="Encounters.openEdit('${e.id}')">
        <h3>${esc(e.name)}</h3>
        <div class="meta">Party of ${e.partySize} · ${e.monsters.length} creature${e.monsters.length===1?'':'s'}</div>
        <div class="grid grid-2" style="margin-top:12px; gap:8px;">
          <div class="stat-box" style="padding:8px;"><div class="label">Total HP</div><div class="value" style="font-size:1.1rem;">${totalHP}</div></div>
          <div class="stat-box" style="padding:8px;"><div class="label">Difficulty</div><div class="value" style="font-size:1rem;">${e.difficulty}</div></div>
        </div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn small ghost" onclick="event.stopPropagation();Encounters.duplicate('${e.id}')">Duplicate</button>
          <button class="btn small danger" onclick="event.stopPropagation();Encounters.remove('${e.id}')">Delete</button>
        </div>
      </div>`;
    }).join('') + `</div>`;
  },

  openNew(){
    const encs = Store.loadEncounters();
    const e = newEncounter('New Encounter ' + (encs.length+1));
    encs.push(e);
    Store.saveEncounters(encs);
    this.openEdit(e.id);
  },

  duplicate(id){
    const encs = Store.loadEncounters();
    const orig = encs.find(e=>e.id===id);
    if(!orig) return;
    const copy = JSON.parse(JSON.stringify(orig));
    copy.id = uid('enc');
    copy.name = orig.name + ' (Copy)';
    copy.monsters.forEach(m=> m.id = uid('mon'));
    encs.push(copy);
    Store.saveEncounters(encs);
    this.renderList();
    toast('Encounter duplicated.');
  },

  remove(id){
    if(!confirm('Delete this encounter permanently?')) return;
    let encs = Store.loadEncounters();
    encs = encs.filter(e=>e.id!==id);
    Store.saveEncounters(encs);
    this.renderList();
    toast('Encounter removed.');
  },

  get(id){ return Store.loadEncounters().find(e=>e.id===id); },
  update(id, mutator){
    const encs = Store.loadEncounters();
    const e = encs.find(x=>x.id===id);
    if(!e) return;
    mutator(e);
    Store.saveEncounters(encs);
  },

  openEdit(id){
    this.activeId = id;
    Nav.go('encounter-edit');
    this.renderEdit();
  },

  closestDifficulty(totalHP, partySize){
    let best = RULES.difficulty[0], bestDiff = Infinity;
    RULES.difficulty.forEach(d=>{
      const target = d.mult * partySize;
      const diff = Math.abs(totalHP - target);
      if(diff < bestDiff){ bestDiff = diff; best = d; }
    });
    return best;
  }
};

Encounters.renderEdit = function(){
  const e = this.get(this.activeId);
  const host = document.getElementById('view-encounter-edit');
  if(!e){ host.innerHTML = '<p>Encounter not found.</p>'; return; }
  const totalHP = e.monsters.reduce((a,m)=>a+(m.hp||0),0);
  const closest = Encounters.closestDifficulty(totalHP, e.partySize);

  host.innerHTML = `
    <div class="page-head">
      <div>
        <span class="eyebrow">Guild Master's Desk</span>
        <h1>${esc(e.name)}</h1>
        <div class="subtitle">Party of ${e.partySize} · ${e.monsters.length} creature${e.monsters.length===1?'':'s'} · Total HP ${totalHP}</div>
      </div>
      <div class="btn-row">
        <button class="btn ghost" onclick="Nav.go('encounters')">&larr; Back to Encounters</button>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-title"><h2>Encounter Setup</h2></div>
        <div class="field"><label>Encounter Name</label><input type="text" value="${esc(e.name)}" onchange="Encounters.setField('${e.id}','name',this.value)"></div>
        <div class="grid grid-2">
          <div class="field"><label>Party Size</label><input type="number" min="1" value="${e.partySize}" onchange="Encounters.setField('${e.id}','partySize',parseInt(this.value)||1)"></div>
          <div class="field"><label>Target Difficulty</label>
            <select onchange="Encounters.setField('${e.id}','difficulty',this.value)">
              ${RULES.difficulty.map(d=>`<option value="${d.name}" ${e.difficulty===d.name?'selected':''}>${d.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <textarea placeholder="Scene notes, terrain, stakes..." rows="3" onchange="Encounters.setField('${e.id}','notes',this.value)">${esc(e.notes)}</textarea>
      </div>

      <div class="card">
        <div class="card-title"><h2>Average Group HP by Encounter Type</h2></div>
        <table>
          <thead><tr><th>Type</th><th>Target HP</th><th>Formula</th></tr></thead>
          <tbody>
            ${RULES.difficulty.map(d=>{
              const target = d.mult * e.partySize;
              const isClosest = d.name===closest.name;
              return `<tr style="${isClosest?'background:rgba(185,143,63,0.14);':''}"><td>${d.name}${isClosest?' <span class="badge '+d.name.toLowerCase()+'">current</span>':''}</td><td>${target}</td><td>Party × ${d.mult}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
        <p class="hint" style="margin-top:10px;">Your current total monster HP (${totalHP}) sits closest to <strong>${closest.name}</strong> for a party of ${e.partySize}.</p>
      </div>
    </div>

    <div class="card" id="gm-ap-card">
      <div class="card-title"><h2>&#9889; GM Action Point Pool</h2></div>
      <p class="hint">The GM gains 1 AP whenever a player or companion takes an action (regardless of how much AP it cost them). Reactions don't grant AP unless used as a normal action on the player's turn.</p>
      <div class="pip-row">
        ${Array.from({length: Math.max(e.gmAP,10)}).map((_,i)=>`<div class="pip ${i<e.gmAP?'filled':''}"></div>`).join('')}
      </div>
      <div class="btn-row" style="justify-content:center; margin-top:14px;">
        <button class="btn small brass" onclick="Encounters.bumpGmAp('${e.id}',1)">+1 AP (player acted)</button>
        <button class="btn small ghost" onclick="Encounters.bumpGmAp('${e.id}',-1)">Spend 1 AP</button>
        <button class="btn small ghost" onclick="Encounters.setGmAp('${e.id}',0)">New Round (Reset to 0)</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <h2>Creatures in this Encounter</h2>
        <button class="btn brass small" onclick="Encounters.openFieldGuide('${e.id}')">&#128214; From Field Guide</button>
        <button class="btn brass small" onclick="Encounters.openMonsterEditor('${e.id}')">+ Add Creature</button>
      </div>
      ${e.monsters.length===0 ? `<div class="empty-state"><div class="glyph">&#128123;</div>No creatures added yet.</div>` : `
      <p class="hint" style="margin-bottom:10px;">Click a creature's <strong>Abilities &amp; Details</strong> to read its full text — the AP chips spend directly from the GM Action Point Pool above. Creatures don't have their own AP; everything comes from the pool.</p>
      <div class="enc-mon-grid">
        ${e.monsters.map(m=> this.monsterCard(e, m)).join('')}
      </div>
      `}
    </div>

    <div class="card">
      <div class="card-title"><h2>Combat Roles Reference</h2></div>
      <div class="grid grid-2">
        ${Object.entries(RULES.roles).map(([role,info])=>`
          <div class="stat-box" style="text-align:left; padding:12px 14px;">
            <div style="font-family:var(--font-display); color:var(--brass-light); font-size:1rem; margin-bottom:4px;">${role}</div>
            <div class="hint" style="margin-bottom:6px;">${info.desc}</div>
            <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--parchment-dim);"><strong>Stats:</strong> ${info.stats}</div>
            <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--parchment-faint); margin-top:4px;"><strong>Abilities:</strong> ${info.abilities}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="gmap-float" id="gmap-float" style="display:${this._gmFloatVisible?'':'none'};">
      <div style="font-family:var(--font-mono); font-size:0.58rem; letter-spacing:0.12em; text-transform:uppercase; color:var(--parchment-faint);">&#9889; GM AP Pool</div>
      <div style="font-family:var(--font-display); font-size:2.1rem; color:var(--brass-light); line-height:1.15;">${e.gmAP}</div>
      <div class="btn-row" style="justify-content:center; gap:6px; margin-top:6px;">
        <button class="btn small brass" title="Player acted — GM gains 1 AP" onclick="Encounters.bumpGmAp('${e.id}',1)">+1</button>
        <button class="btn small ghost" title="Spend 1 AP" onclick="Encounters.bumpGmAp('${e.id}',-1)">−1</button>
      </div>
      <button class="btn small ghost" style="margin-top:6px; width:100%; justify-content:center;" onclick="Encounters.setGmAp('${e.id}',0)">Reset</button>
    </div>
  `;
  this.watchGmApCard();
};

/* Show a compact floating GM AP pool on the left once the main pool card
   scrolls out of view, so it stays reachable while tracking creatures. */
Encounters._gmFloatVisible = false;
Encounters.watchGmApCard = function(){
  const card = document.getElementById('gm-ap-card');
  const float = document.getElementById('gmap-float');
  if(!card || !float || !('IntersectionObserver' in window)) return;
  if(this._gmObserver) this._gmObserver.disconnect();
  this._gmObserver = new IntersectionObserver(entries=>{
    this._gmFloatVisible = !entries[0].isIntersecting;
    float.style.display = this._gmFloatVisible ? '' : 'none';
  }, {threshold: 0});
  this._gmObserver.observe(card);
};

/* ---------------------- Creature cards & ability text ---------------------- */
/* Which creature cards are expanded (UI state only, not saved). */
Encounters.expanded = new Set();

Encounters.toggleDetails = function(monId){
  if(this.expanded.has(monId)) this.expanded.delete(monId);
  else this.expanded.add(monId);
  this.renderEdit();
};

/* Parse a block of creature text into lines of {name, parens, ap, desc}.
   Handles "NAME [MAGIC] (2 AP) - description", "TRAIT NAME - description",
   and plain lines with no recognizable name. */
function parseCreatureLines(text){
  return (text||'').split('\n').map(l=>l.trim()).filter(Boolean).map(line=>{
    const withAP = line.match(/^(.+?)\s*\(([^)]*?(\d+)\s*AP[^)]*)\)\s*[-–—:]?\s*(.*)$/i);
    if(withAP) return {name:withAP[1].trim(), parens:withAP[2].trim(), ap:parseInt(withAP[3]), desc:withAP[4].trim()};
    const plain = line.match(/^(.+?)\s+[-–—]\s+(.*)$/);
    if(plain) return {name:plain[1].trim(), parens:null, ap:null, desc:plain[2].trim()};
    return {name:null, parens:null, ap:null, desc:line};
  });
}

Encounters.abilityRows = function(encId, text){
  return parseCreatureLines(text).map(a=>{
    // The chip already shows a plain "N AP" cost; only repeat the parenthetical
    // when it carries extra info like "3 AP, once per scene".
    const extra = a.parens && !/^\d+\s*AP$/i.test(a.parens);
    return `
    <div class="ability-row">
      ${a.ap!==null ? `<button class="ap-chip" title="Spend ${a.ap} AP from the GM pool" onclick="Encounters.useAbility('${encId}',${a.ap})">${a.ap} AP</button>` : ''}
      <div>${a.name?`<strong>${esc(a.name)}</strong>${extra?` <span class="ability-cost">(${esc(a.parens)})</span>`:''} — `:''}${esc(a.desc)}</div>
    </div>`;
  }).join('');
};

Encounters.monsterCard = function(e, m){
  const dmg = damageBreakpoints(m.stats.attack);
  const hpPct = clamp((m.hpCurrent/m.hp)*100,0,100);
  const armPct = m.armor>0 ? clamp((m.armorCurrent/m.armor)*100,0,100) : 0;
  const evPct = m.evasion>0 ? clamp((m.evasionCurrent/m.evasion)*100,0,100) : 0;
  const expanded = this.expanded.has(m.id);
  const down = m.hpCurrent<=0;

  const trackerRow = (label, cls, cur, max, key)=>`
    <div class="tracker-row">
      <span class="tracker-label">${label}</span>
      <div class="bar-track" style="flex:1;"><div class="bar-fill ${cls}" style="width:${clamp((cur/max)*100,0,100)}%"></div></div>
      <button class="icon-btn" onclick="Encounters.bumpMonster('${e.id}','${m.id}','${key}',-1,0,${max})">−</button>
      <span class="tracker-val">${cur}/${max}</span>
      <button class="icon-btn" onclick="Encounters.bumpMonster('${e.id}','${m.id}','${key}',1,0,${max})">+</button>
    </div>`;

  return `<div class="card enc-mon ${down?'downed':''}" style="margin:0;">
    <div class="card-title" style="margin-bottom:8px;">
      <div style="min-width:0;">
        <h3 style="text-transform:none; letter-spacing:0; font-size:1.05rem; color:var(--brass-light); margin:0;">${esc(m.name)}${down?' <span class="tag reaction">Down</span>':''}</h3>
        <div class="meta hint">${esc(m.role)} · ${esc(m.size)} ${esc(m.type)}</div>
      </div>
      <div class="btn-row">
        <button class="icon-btn" title="Duplicate creature" onclick="Encounters.duplicateMonster('${e.id}','${m.id}')">&#10697;</button>
        <button class="icon-btn" title="Edit" onclick="Encounters.openMonsterEditor('${e.id}','${m.id}')">&#9998;</button>
        <button class="icon-btn" title="Remove" onclick="Encounters.removeMonster('${e.id}','${m.id}')">&times;</button>
      </div>
    </div>
    ${trackerRow('HP','hp',m.hpCurrent,m.hp,'hpCurrent')}
    ${m.armor>0 ? trackerRow('Armor','armor',m.armorCurrent,m.armor,'armorCurrent') : ''}
    ${m.evasion>0 ? trackerRow('Evasion','evasion',m.evasionCurrent,m.evasion,'evasionCurrent') : ''}
    <div class="hint" style="margin-top:10px;"><strong>Attack ${m.stats.attack}</strong> — 1 dmg ≤${dmg.t1} · 2 dmg ≤${dmg.t2} · 3 dmg ≤${dmg.t3} · doubles crit</div>
    <button class="btn small ghost" style="width:100%; justify-content:center; margin-top:10px;" onclick="Encounters.toggleDetails('${m.id}')">${expanded?'&#9652; Hide Details':'&#9662; Abilities &amp; Details'}</button>
    ${expanded ? this.monsterDetails(e, m) : ''}
  </div>`;
};

Encounters.monsterDetails = function(e, m){
  const section = (title, html)=> html ? `<div class="detail-head">${title}</div>${html}` : '';
  const textRows = (text)=> parseCreatureLines(text).map(a=>`
    <div class="ability-row">
      <div>${a.name?`<strong>${esc(a.name)}</strong> — `:''}${esc(a.desc)}</div>
    </div>`).join('');
  return `<div class="mon-details">
    ${m.description?`<div class="desc" style="font-size:0.8rem; color:var(--parchment-faint); font-style:italic; margin-top:10px; line-height:1.5;">${esc(m.description)}</div>`:''}
    ${section('Abilities', this.abilityRows(e.id, m.abilities))}
    ${section('Reactions', this.abilityRows(e.id, m.reactions))}
    ${section('Traits &amp; Passives', textRows(m.traits))}
    ${section('Behavior &amp; Drops', textRows(m.behavior))}
  </div>`;
};

/* Spend an ability's AP cost from the shared GM pool. */
Encounters.useAbility = function(encId, cost){
  if(cost===0){ toast('Free ability — no AP spent.'); return; }
  const e = this.get(encId);
  if(!e) return;
  if(e.gmAP < cost){ toast(`Not enough GM AP — the pool has ${e.gmAP}, this costs ${cost}.`); return; }
  this.update(encId, en=>{ en.gmAP -= cost; });
  this.renderEdit();
  toast(`Spent ${cost} AP from the GM pool.`);
};

/* "Gruntling" → "Gruntling #2", "Gruntling #3", ... */
function numberedMonsterName(e, base){
  base = base.replace(/ #\d+$/,'');
  const count = e.monsters.filter(m=> m.name===base || m.name.startsWith(base+' #')).length;
  return count===0 ? base : `${base} #${count+1}`;
}

Encounters.duplicateMonster = function(encId, monId){
  let name = '';
  this.update(encId, e=>{
    const orig = e.monsters.find(x=>x.id===monId);
    if(!orig) return;
    const copy = JSON.parse(JSON.stringify(orig));
    copy.id = uid('mon');
    copy.name = numberedMonsterName(e, orig.name);
    copy.hpCurrent = copy.hp;
    copy.armorCurrent = copy.armor;
    copy.evasionCurrent = copy.evasion;
    name = copy.name;
    e.monsters.splice(e.monsters.indexOf(orig)+1, 0, copy);
  });
  this.renderEdit();
  if(name) toast(`${name} added.`);
};

/* ------------------------- Creature Field Guide -------------------------- */
Encounters.openFieldGuide = function(encId, filterCat, query){
  filterCat = filterCat===undefined||filterCat===null ? '' : filterCat;
  query = (query||'').toLowerCase();
  const list = BESTIARY.filter(b=>
    (!filterCat || b.category===filterCat) &&
    (!query || b.name.toLowerCase().includes(query) || b.role.toLowerCase().includes(query) || b.type.toLowerCase().includes(query))
  );
  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>Creature Field Guide</h2>
    <p class="subtitle">Premade creatures from the Guild's records. Stats default to 10 if not listed; weapons are Adjacent range unless noted.</p>
    <div class="btn-row" style="margin-bottom:10px; flex-wrap:wrap;">
      <button class="btn small ${!filterCat?'brass':'ghost'}" onclick="Encounters.openFieldGuide('${encId}','',document.getElementById('fg-search')?document.getElementById('fg-search').value:'')">All</button>
      ${BESTIARY_CATEGORIES.map(cat=>`<button class="btn small ${filterCat===cat?'brass':'ghost'}" onclick="Encounters.openFieldGuide('${encId}','${cat}',document.getElementById('fg-search')?document.getElementById('fg-search').value:'')">${cat}s</button>`).join('')}
    </div>
    <div class="field"><input type="text" id="fg-search" placeholder="Search by name, archetype, or type..." value="${esc(query)}" oninput="Encounters.openFieldGuide('${encId}','${filterCat}',this.value); setTimeout(()=>{const s=document.getElementById('fg-search'); if(s){s.focus(); s.setSelectionRange(s.value.length,s.value.length);}},0);"></div>
    ${list.length===0 ? `<p class="hint">No creatures match.</p>` : list.map((b,i)=>`
      <div class="skill-pick">
        <div class="info">
          <div class="name">${esc(b.name)}</div>
          <div class="meta-row">
            <span class="tag">${esc(b.category)}</span>
            <span class="tag">${esc(b.role)}</span>
            <span class="tag">${esc(b.size)}</span>
            <span class="tag">HP ${b.hp}${b.armor?` · Armor ${b.armor}`:''}</span>
          </div>
          <div class="desc">${esc(b.description)}</div>
          <div class="cost-line" style="margin-top:4px;">${esc(b.statLine)}${b.composure?` · Composure ${b.composure}`:''}</div>
          <div class="cost-line">Weapons: ${esc(b.weapons)} · Drops: ${esc(b.drops)}</div>
        </div>
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px;">
          <div class="btn-row" style="gap:4px;">
            <button class="icon-btn" title="Fewer" onclick="Encounters.fgQty('fgq-${i}',-1)">−</button>
            <span id="fgq-${i}" style="font-family:var(--font-mono); min-width:22px; text-align:center;">1</span>
            <button class="icon-btn" title="More" onclick="Encounters.fgQty('fgq-${i}',1)">+</button>
          </div>
          <button class="btn small brass" onclick="Encounters.addFromBestiary('${encId}','${esc(b.name).replace(/'/g,"\\'")}', parseInt(document.getElementById('fgq-${i}').textContent)||1)">+ Add</button>
        </div>
      </div>`).join('')}
    <div class="section-divider"></div>
    <div class="card-title"><h2>Drop Rules</h2></div>
    <p class="hint">Drop rarity is determined by quest rank and difficulty:</p>
    <table>
      <thead><tr><th>Rarity</th><th>Quest Rank & Difficulty</th></tr></thead>
      <tbody>${DROP_RULES.rarity.map(r=>`<tr><td>${r.rarity}</td><td>${r.quests}</td></tr>`).join('')}</tbody>
    </table>
    <p class="hint" style="margin-top:8px;">Recommended number of drops when making your own creatures (a guideline, not a hard limit):</p>
    <table>
      <thead><tr><th>Archetype</th><th>Drops</th><th>Archetype</th><th>Drops</th></tr></thead>
      <tbody>${[0,1,2,3].map(i=>`<tr><td>${DROP_RULES.counts[i].archetype}</td><td>${DROP_RULES.counts[i].drops}</td><td>${DROP_RULES.counts[i+4].archetype}</td><td>${DROP_RULES.counts[i+4].drops}</td></tr>`).join('')}</tbody>
    </table>
  `);
};

Encounters.fgQty = function(elId, delta){
  const el = document.getElementById(elId);
  if(!el) return;
  el.textContent = clamp((parseInt(el.textContent)||1)+delta, 1, 20);
};

Encounters.addFromBestiary = function(encId, name, qty){
  const b = BESTIARY.find(x=>x.name===name);
  if(!b) return;
  qty = clamp(parseInt(qty)||1, 1, 20);
  this.update(encId, e=>{
    for(let i=0;i<qty;i++){
      const m = newMonster(numberedMonsterName(e, b.name));
      m.role = b.role; m.size = b.size; m.type = b.type;
      m.tier = e.difficulty || m.tier;
      m.stats = { vitality:b.vitality, attack:b.attack, dexterity:b.dexterity, focus:b.focus };
      m.hp = b.hp; m.hpCurrent = b.hp;
      m.armor = b.armor; m.armorCurrent = b.armor;
      m.evasion = b.evasion; m.evasionCurrent = b.evasion;
      m.traits = `STATS: ${b.statLine}${b.composure?` | Composure ${b.composure}`:''}${b.languages && b.languages!=='—'?` | Languages: ${b.languages}`:''}\nWEAPONS: ${b.weapons}\n\n${b.traits}`.trim();
      m.abilities = b.abilities;
      m.reactions = b.reactions;
      m.behavior = `${b.behavior}\n\nDROPS: ${b.drops}`.trim();
      m.description = b.description;
      e.monsters.push(m);
    }
  });
  this.renderEdit();
  toast(`${qty>1?qty+'× ':''}${b.name} added to the encounter.`);
};

Encounters.setField = function(id, key, val){ this.update(id, e=>{ e[key]=val; }); this.renderEdit(); };
Encounters.bumpGmAp = function(id, delta){ this.update(id, e=>{ e.gmAP = Math.max(0, e.gmAP+delta); }); this.renderEdit(); };
Encounters.setGmAp = function(id, val){ this.update(id, e=>{ e.gmAP = val; }); this.renderEdit(); };
Encounters.removeMonster = function(id, monId){
  this.update(id, e=>{ e.monsters = e.monsters.filter(m=>m.id!==monId); });
  this.renderEdit();
};
Encounters.bumpMonster = function(id, monId, key, delta, lo, hi){
  this.update(id, e=>{
    const m = e.monsters.find(x=>x.id===monId);
    if(m) m[key] = clamp((m[key]||0)+delta, lo, hi);
  });
  this.renderEdit();
};

/* ---------------------------- Monster Editor Modal ---------------------------- */
Encounters.openMonsterEditor = function(encId, monId){
  const e = this.get(encId);
  const editing = !!monId;
  const m = editing ? e.monsters.find(x=>x.id===monId) : newMonster();

  openModal(`
    <button class="close-x" onclick="closeModal()">&times;</button>
    <h2>${editing?'Edit':'Add'} Creature</h2>
    <div class="grid grid-2">
      <div class="field"><label>Name</label><input type="text" id="mn-name" value="${esc(m.name)}"></div>
      <div class="field"><label>Role</label>
        <select id="mn-role">
          ${Object.keys(RULES.roles).map(r=>`<option value="${r}" ${m.role===r?'selected':''}>${r}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="grid grid-3">
      <div class="field"><label>Tier</label>
        <select id="mn-tier">
          ${RULES.difficulty.map(d=>`<option value="${d.name}" ${m.tier===d.name?'selected':''}>${d.name}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Size</label><input type="text" id="mn-size" value="${esc(m.size)}" placeholder="Small/Medium/Large..."></div>
      <div class="field"><label>Type</label><input type="text" id="mn-type" value="${esc(m.type)}" placeholder="Beast, Undead..."></div>
    </div>

    <div class="hint" id="mn-role-hint" style="margin-bottom:10px;">${RULES.roles[m.role].desc} <strong>Suggested:</strong> ${RULES.roles[m.role].stats}</div>
    <button type="button" class="btn small ghost" style="margin-bottom:14px;" onclick="Encounters.applyRoleSuggestion('${encId}')">&#10022; Auto-fill from Role Suggestion</button>

    <div class="grid grid-4">
      <div class="field"><label>Vitality</label><input type="number" id="mn-vitality" value="${m.stats.vitality}"></div>
      <div class="field"><label>Attack</label><input type="number" id="mn-attack" value="${m.stats.attack}"></div>
      <div class="field"><label>Dexterity</label><input type="number" id="mn-dexterity" value="${m.stats.dexterity}"></div>
      <div class="field"><label>Focus</label><input type="number" id="mn-focus" value="${m.stats.focus}"></div>
    </div>
    <div class="grid grid-3">
      <div class="field"><label>Max HP</label><input type="number" id="mn-hp" value="${m.hp}"></div>
      <div class="field"><label>Armor</label><input type="number" id="mn-armor" value="${m.armor}"></div>
      <div class="field"><label>Evasion</label><input type="number" id="mn-evasion" value="${m.evasion}"></div>
    </div>
    <p class="hint" style="margin:-4px 0 12px;">Creatures don't have their own AP — their abilities spend from the GM Action Point Pool.</p>

    <div class="field"><label>Traits / Passives</label><textarea id="mn-traits" rows="2">${esc(m.traits)}</textarea></div>
    <div class="field"><label>Abilities</label><textarea id="mn-abilities" rows="2">${esc(m.abilities)}</textarea></div>
    <div class="field"><label>Reactions</label><textarea id="mn-reactions" rows="2">${esc(m.reactions)}</textarea></div>
    <div class="field"><label>Behavior / Tactics</label><textarea id="mn-behavior" rows="2">${esc(m.behavior)}</textarea></div>

    <div class="btn-row">
      <button class="btn primary" onclick="Encounters.saveMonster('${encId}','${editing?monId:''}')">Save Creature</button>
      <button class="btn ghost" onclick="closeModal()">Cancel</button>
    </div>
  `);

  document.getElementById('mn-role').addEventListener('change', function(){
    document.getElementById('mn-role-hint').innerHTML = RULES.roles[this.value].desc + ' <strong>Suggested:</strong> ' + RULES.roles[this.value].stats;
  });
};

Encounters.applyRoleSuggestion = function(encId){
  const e = this.get(encId);
  const role = document.getElementById('mn-role').value;
  const size = e.partySize;
  const diffMult = RULES.difficulty.find(d=>d.name===e.difficulty)?.mult || 9;
  const groupHP = diffMult * size;
  let hp = 10, attack = 12, evasion = 0;
  if(role==='Bruiser'){ hp = Math.round(groupHP/2); attack = 12; evasion = 0; }
  else if(role==='Striker'){ hp = size; attack = 17; evasion = 2; }
  else if(role==='Support'){ hp = size*3; attack = 10; evasion = 2; }
  else if(role==='Leader'){ hp = size+2; attack = 14; evasion = 1; }
  else if(role==='Elite'){ hp = Math.round((groupHP/2)*1.5); attack = 16; evasion = 2; }
  else if(role==='Horde'){ hp = groupHP; attack = 16; evasion = 0; }
  else if(role==='Minion'){ hp = 1; attack = 10; evasion = 0; }
  document.getElementById('mn-hp').value = hp;
  document.getElementById('mn-attack').value = attack;
  document.getElementById('mn-evasion').value = evasion;
  toast(`Suggested stats for ${role} applied — feel free to adjust.`);
};

Encounters.saveMonster = function(encId, monId){
  const data = {
    name: document.getElementById('mn-name').value.trim() || 'Unnamed Creature',
    role: document.getElementById('mn-role').value,
    tier: document.getElementById('mn-tier').value,
    size: document.getElementById('mn-size').value.trim(),
    type: document.getElementById('mn-type').value.trim(),
    stats: {
      vitality: parseInt(document.getElementById('mn-vitality').value)||10,
      attack: parseInt(document.getElementById('mn-attack').value)||10,
      dexterity: parseInt(document.getElementById('mn-dexterity').value)||10,
      focus: parseInt(document.getElementById('mn-focus').value)||10,
    },
    hp: parseInt(document.getElementById('mn-hp').value)||1,
    armor: parseInt(document.getElementById('mn-armor').value)||0,
    evasion: parseInt(document.getElementById('mn-evasion').value)||0,
    traits: document.getElementById('mn-traits').value.trim(),
    abilities: document.getElementById('mn-abilities').value.trim(),
    reactions: document.getElementById('mn-reactions').value.trim(),
    behavior: document.getElementById('mn-behavior').value.trim(),
  };
  this.update(encId, e=>{
    if(monId){
      const m = e.monsters.find(x=>x.id===monId);
      Object.assign(m, data);
      m.hpCurrent = Math.min(m.hpCurrent, m.hp);
      m.armorCurrent = Math.min(m.armorCurrent, m.armor);
      m.evasionCurrent = Math.min(m.evasionCurrent ?? m.evasion, m.evasion);
    } else {
      const m = newMonster(data.name);
      Object.assign(m, data);
      m.hpCurrent = m.hp;
      m.armorCurrent = m.armor;
      m.evasionCurrent = m.evasion;
      e.monsters.push(m);
    }
  });
  closeModal();
  this.renderEdit();
  toast('Creature saved.');
};

/* ---------------------------- REFERENCE VIEW ---------------------------- */
const Reference = {
  render(){
    const host = document.getElementById('view-reference');
    host.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Codex</span>
          <h1>Quick Reference</h1>
          <div class="subtitle">Core resolution, action points, and damage mechanics from the rulebook, at a glance.</div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-title"><h2>Resolving Actions</h2></div>
          <p class="hint">Roll 2d12 and add relevant Talent/Stat bonuses if applicable, then compare against a Target Number (TN) — usually the relevant Stat or Talent rank. Rolling at or under the TN succeeds.</p>
          <p class="hint">Doubles are a Critical Success: double damage, healing, or a spectacular outcome. Even doubles that exceed the TN still count as a Critical Success — deal 2 damage or healing on a Critical Success that would otherwise miss.</p>
          <ul class="hint" style="padding-left:18px;">
            <li>Rolling doubles is a <strong>Critical Success</strong> (or critical failure if doubles are rolled over the TN, per your GM's ruling).</li>
            <li>Advantage/Disadvantage: roll an extra d12 and take the better/worse of the two relevant dice.</li>
          </ul>
        </div>
        <div class="card">
          <div class="card-title"><h2>Damage by Attack Stat</h2></div>
          <p class="hint">On a successful attack roll, damage scales with how far under your Target Number (Attack) the roll landed:</p>
          <table>
            <tbody>
              <tr><td>Roll ≤ Attack − 8</td><td><strong>3 damage</strong></td></tr>
              <tr><td>Roll ≤ Attack − 4</td><td><strong>2 damage</strong></td></tr>
              <tr><td>Roll ≤ Attack</td><td><strong>1 damage</strong></td></tr>
              <tr><td>Doubles</td><td><strong>Critical — double damage</strong></td></tr>
            </tbody>
          </table>
        </div>
        <div class="card">
          <div class="card-title"><h2>Core Resource Pools</h2></div>
          <table>
            <tbody>
              <tr><td><strong>HP</strong></td><td>½ Vitality, rounded up. Reduced after Armor is depleted.</td></tr>
              <tr><td><strong>Focus</strong></td><td>Equal to Focus stat. Fuels skills &amp; items. Recovers on a new scene.</td></tr>
              <tr><td><strong>Armor</strong></td><td>Temporary HP, absorbed before HP. Doesn't stack — take the higher value. Refreshes on a new scene.</td></tr>
              <tr><td><strong>Evasion</strong></td><td>+1 at Dexterity 14/16/18. Fully avoids an attack when spent.</td></tr>
              <tr><td><strong>Action Points</strong></td><td>3 per round for players. Doesn't carry over between rounds.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="card">
          <div class="card-title"><h2>Leveling Up</h2></div>
          <table>
            <tbody>
              <tr><td>+1</td><td>Stat point</td></tr>
              <tr><td>+3</td><td>Talent points</td></tr>
              <tr><td>+1</td><td>Skill point</td></tr>
              <tr><td>+100g</td><td>Starting gold, per level above 1</td></tr>
            </tbody>
          </table>
        </div>
        <div class="card">
          <div class="card-title"><h2>Gear Framework</h2></div>
          <p class="hint">Every adventurer keeps ready: 1 Main Hand, 1 Off Hand, Armor, up to 3 Consumables, 1 Tool Kit, and 1 Trinket. Two-handed weapons occupy both hand slots. Using an item from any of these slots costs 1 AP.</p>
        </div>
        <div class="card">
          <div class="card-title"><h2>Encounter Difficulty (Group HP)</h2></div>
          <table>
            <thead><tr><th>Type</th><th>Formula</th></tr></thead>
            <tbody>
              ${RULES.difficulty.map(d=>`<tr><td>${d.name}</td><td>Party Size × ${d.mult}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><h2>Combat Roles</h2></div>
        <div class="grid grid-3">
          ${Object.entries(RULES.roles).map(([role,info])=>`
            <div class="stat-box" style="text-align:left; padding:12px 14px;">
              <div style="font-family:var(--font-display); color:var(--brass-light); font-size:1rem; margin-bottom:4px;">${role}</div>
              <div class="hint">${info.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};

/* ---------------------------- DICE ROLLER ---------------------------- */
/* 2d12 roller: pick a Stat or Talent (TN auto-fills from a saved adventurer,
   or type any TN). Roll at or under the TN to succeed; doubles are always a
   Critical Success. Attack rolls also show the damage dealt. */
const DiceRoller = {
  STAT_KINDS: ['Vitality','Attack','Dexterity','Focus'],
  last: { charId:'', kind:'Attack', tn:12 },

  open(){
    const chars = Store.loadChars();
    openModal(`
      <button class="close-x" onclick="closeModal()">&times;</button>
      <h2>&#127922; Dice Roller — 2d12</h2>
      <p class="subtitle">Roll at or under the Target Number to succeed. Doubles are a Critical Success.</p>
      <div class="grid grid-3">
        <div class="field"><label>Adventurer (optional)</label>
          <select id="dr-char" onchange="DiceRoller.syncTN()">
            <option value="">— Manual TN —</option>
            ${chars.map(c=>`<option value="${c.id}" ${this.last.charId===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Roll — Stat or Talent</label>
          <select id="dr-kind" onchange="DiceRoller.syncTN()">
            <optgroup label="Stats">
              ${this.STAT_KINDS.map(k=>`<option value="${k}" ${this.last.kind===k?'selected':''}>${k}</option>`).join('')}
            </optgroup>
            <optgroup label="Talents">
              ${RULES.talents.map(k=>`<option value="${k}" ${this.last.kind===k?'selected':''}>${k}</option>`).join('')}
            </optgroup>
          </select>
        </div>
        <div class="field"><label>Target Number (TN)</label>
          <input type="number" id="dr-tn" min="2" max="24" value="${this.last.tn}" onchange="DiceRoller.last.tn=parseInt(this.value)||12">
        </div>
      </div>
      <div class="btn-row" style="justify-content:center; margin-top:4px;">
        <button class="btn primary" style="font-size:1rem; padding:10px 26px;" onclick="DiceRoller.roll()">&#127922; Roll 2d12</button>
      </div>
      <div id="dr-result"></div>
    `);
    this.syncTN();
  },

  tnFor(c, kind){
    if(!c) return null;
    if(this.STAT_KINDS.includes(kind)) return c.stats[kind.toLowerCase()];
    return c.talents[kind];
  },

  syncTN(){
    const charId = document.getElementById('dr-char').value;
    const kind = document.getElementById('dr-kind').value;
    this.last.charId = charId;
    this.last.kind = kind;
    const c = Store.loadChars().find(x=>x.id===charId);
    const tn = this.tnFor(c, kind);
    if(tn != null){
      document.getElementById('dr-tn').value = tn;
      this.last.tn = tn;
    }
  },

  roll(){
    const kind = document.getElementById('dr-kind').value;
    const tn = parseInt(document.getElementById('dr-tn').value) || 12;
    this.last.tn = tn;
    const d1 = 1 + Math.floor(Math.random()*12);
    const d2 = 1 + Math.floor(Math.random()*12);
    const total = d1 + d2;
    const doubles = d1 === d2;
    const success = total <= tn;
    const isAttack = kind === 'Attack';

    let cls, banner;
    if(doubles){
      cls = 'crit';
      banner = success ? '&#10022; Critical Success!' : '&#10022; Critical Success! (over TN)';
    } else if(success){
      cls = 'success'; banner = 'Success';
    } else {
      cls = 'fail'; banner = 'Failure';
    }

    let dmgLine = '';
    if(isAttack){
      const bp = damageBreakpoints(tn);
      const base = total <= bp.t3 ? 3 : total <= bp.t2 ? 2 : 1;
      let dmg, note;
      if(doubles && success){ dmg = base*2; note = `${base} damage doubled by the Critical`; }
      else if(doubles){ dmg = 2; note = 'Critical on a missed roll always deals 2'; }
      else if(success){ dmg = base; note = `rolled ≤ ${base===3?bp.t3+' (Attack −8)':base===2?bp.t2+' (Attack −4)':bp.t1+' (Attack)'}`; }
      else { dmg = 0; note = ''; }
      dmgLine = dmg > 0
        ? `<div class="roll-dmg">Deal <strong>${dmg} damage</strong><span class="hint" style="display:block; margin-top:2px;">${note}</span></div>`
        : `<div class="roll-dmg miss">Miss — no damage.</div>`;
    }

    document.getElementById('dr-result').innerHTML = `
      <div class="dice-tray">
        <div class="die ${doubles?'crit':''}">${d1}</div>
        <div class="die ${doubles?'crit':''}">${d2}</div>
      </div>
      <div style="text-align:center; font-family:var(--font-mono); font-size:0.78rem; color:var(--parchment-faint); margin-bottom:8px;">
        Total <strong style="color:var(--parchment);">${total}</strong> vs ${esc(kind)} TN <strong style="color:var(--parchment);">${tn}</strong>${doubles?' · doubles!':''}
      </div>
      <div class="roll-banner ${cls}">${banner}</div>
      ${dmgLine}
    `;
  }
};

/* ---------------------------- INIT ---------------------------- */
(function init(){
  Home.render();
  if(LS.volatile){
    toast('This viewer blocks saving — your changes will be lost. Open the file with Chrome or Firefox instead.');
  }
  // Installable app + offline support when served from a real URL.
  // (Service workers can't register from file://, so this is skipped there.)
  if('serviceWorker' in navigator && (location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname))){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
})();
